'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {Mic,X} from 'lucide-react';

type Turn={role:'user'|'assistant';content:string};
type Phase='idle'|'listening'|'thinking'|'speaking'|'error';
type Result={transcript:string};
type Recognition={lang:string;interimResults:boolean;continuous:boolean;start():void;stop():void;abort():void;
  onresult:((e:{results:ArrayLike<ArrayLike<Result>&{isFinal:boolean}>})=>void)|null;onend:(()=>void)|null;onerror:((e:{error:string})=>void)|null};

const prompts=['What are you working on right now?','How do you make AI run on small medical devices?','What roles are you looking for?'];
const label:Record<Phase,string>={idle:'Tap to talk',listening:'Listening…',thinking:'Thinking…',speaking:'Speaking — tap to interrupt',error:'Tap to try again'};

function recognitionCtor(){const w=window as unknown as {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};return w.SpeechRecognition||w.webkitSpeechRecognition;}
/** Prefer natural-sounding English voices where the browser offers them. */
function pickVoice(){const voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));return voices.find(v=>/natural|neural|online/i.test(v.name))||voices.find(v=>/google/i.test(v.name))||voices.find(v=>v.default)||voices[0];}

/** Floating "Interview me!" voice agent: speak a question, hear the answer. */
export default function Interview({name,portrait}:{name:string;portrait?:string}){
  const first=name.split(/\s+/)[0]||name;
  const [open,setOpen]=useState(false);
  const [bubble,setBubble]=useState(false);
  const [phase,setPhase]=useState<Phase>('idle');
  const [heard,setHeard]=useState('');
  const [said,setSaid]=useState('');
  const [note,setNote]=useState('');
  const [voice,setVoice]=useState({listen:true,speak:true});
  const [typed,setTyped]=useState('');
  const history=useRef<Turn[]>([]);
  const rec=useRef<Recognition|null>(null);
  const abort=useRef<AbortController|null>(null);
  const queue=useRef(0);
  const gen=useRef(0);
  const streamDone=useRef(true);
  const live=useRef(false);
  const trigger=useRef<HTMLButtonElement>(null);
  const orb=useRef<HTMLButtonElement>(null);

  useEffect(()=>{
    setVoice({listen:!!recognitionCtor(),speak:'speechSynthesis' in window});
    if('speechSynthesis' in window)speechSynthesis.getVoices();
    let seen=false;try{seen=localStorage.getItem('interview-seen')==='1'}catch{}
    if(seen)return;const t=setTimeout(()=>setBubble(true),1600);return()=>clearTimeout(t);
  },[]);
  useEffect(()=>{if(!open)return;orb.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close();};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);},[open]);// eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>()=>stopAll(),[]);// eslint-disable-line react-hooks/exhaustive-deps

  function stopAll(){gen.current++;live.current=false;rec.current?.abort();abort.current?.abort();if('speechSynthesis' in window)speechSynthesis.cancel();queue.current=0;}
  function show(){setOpen(true);setBubble(false);try{localStorage.setItem('interview-seen','1')}catch{}}
  function close(){stopAll();setOpen(false);setPhase('idle');trigger.current?.focus();}

  function listen(){
    const Ctor=recognitionCtor();if(!Ctor)return;
    if('speechSynthesis' in window)speechSynthesis.cancel();
    const r=new Ctor();r.lang=navigator.language||'en-US';r.interimResults=true;r.continuous=false;
    let text='';
    r.onresult=e=>{text='';for(let i=0;i<e.results.length;i++)text+=e.results[i][0].transcript;setHeard(text);};
    r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){setNote('Allow microphone access to talk.');setPhase('error');}};
    r.onend=()=>{rec.current=null;if(text.trim())void ask(text);else setPhase(p=>p==='listening'?'idle':p);};
    rec.current=r;setHeard('');setSaid('');setNote('');setPhase('listening');live.current=true;
    try{r.start();}catch{setPhase('idle');}
  }

  /** Speak finished sentences as soon as they arrive, so the answer starts quickly. */
  function speakChunk(text:string,onAllDone:()=>void){
    if(!voice.speak||!text.trim())return;
    const u=new SpeechSynthesisUtterance(text.replace(/[*_#`>|\[\]]/g,'').replace(/https?:\/\/\S+/g,'the link on my site'));
    const v=pickVoice();if(v)u.voice=v;u.rate=1.02;
    const mine=gen.current;queue.current++;
    u.onend=u.onerror=()=>{if(mine!==gen.current)return;queue.current--;if(queue.current<=0&&streamDone.current)onAllDone();};
    speechSynthesis.speak(u);
  }

  async function ask(question:string){
    const q=question.trim();if(!q)return;
    setHeard(q);setSaid('');setNote('');setPhase('thinking');
    const turns=[...history.current,{role:'user' as const,content:q}];
    const controller=new AbortController();abort.current=controller;streamDone.current=false;queue.current=0;const mine=++gen.current;
    // After the answer has been spoken, listen again so the interview flows hands-free.
    const finished=()=>{if(!live.current||mine!==gen.current)return;if(voice.listen)listen();else setPhase('idle');};
    let answer='',pending='';
    try{
      const res=await fetch('/api/interview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:turns}),signal:controller.signal});
      if(!res.ok||!res.body){let m='Something went wrong. Please try again.';try{m=(await res.json()).error||m}catch{}throw Error(m);}
      const reader=res.body.getReader();const decoder=new TextDecoder();
      setPhase(voice.speak?'speaking':'idle');
      for(;;){
        const {done,value}=await reader.read();if(done)break;
        const chunk=decoder.decode(value,{stream:true});answer+=chunk;pending+=chunk;setSaid(answer);
        const last=Math.max(pending.lastIndexOf('. '),pending.lastIndexOf('! '),pending.lastIndexOf('? '),pending.lastIndexOf('\n'));
        if(last>0){speakChunk(pending.slice(0,last+1),finished);pending=pending.slice(last+1);}
      }
      streamDone.current=true;
      if(pending.trim())speakChunk(pending,finished);
      history.current=[...turns,{role:'assistant' as const,content:answer}].slice(-16);
      if(!voice.speak||queue.current===0)finished();
    }catch(error){
      streamDone.current=true;
      if((error as Error).name==='AbortError')return;
      setNote((error as Error).message);setPhase('error');live.current=false;
    }
  }

  function tapOrb(){
    if(phase==='listening'){rec.current?.stop();return;}
    if(phase==='speaking'||phase==='thinking'){gen.current++;abort.current?.abort();if('speechSynthesis' in window)speechSynthesis.cancel();queue.current=0;streamDone.current=true;if(voice.listen)listen();else setPhase('idle');return;}
    if(voice.listen)listen();
  }
  function submitTyped(e:FormEvent){e.preventDefault();const q=typed;setTyped('');live.current=true;void ask(q);}

  return <div className="interview">
    {open&&<section className={'voice-pane phase-'+phase} role="dialog" aria-modal="false" aria-labelledby="voice-title">
      <header className="voice-head">
        <span className="interview-avatar" aria-hidden="true">{portrait?<img src={portrait} alt=""/>:first[0]}</span>
        <div><h2 id="voice-title">Interview {first}</h2><p><i aria-hidden="true"/>Voice AI · answers from {first}’s work</p></div>
        <button className="icon" onClick={close} aria-label="End interview" title="End"><X size={18}/></button>
      </header>

      <div className="voice-stage">
        <button ref={orb} className="orb" onClick={tapOrb} disabled={!voice.listen&&phase!=='speaking'&&phase!=='thinking'} aria-label={label[phase]}>
          <span className="orb-ring" aria-hidden="true"/><span className="orb-ring r2" aria-hidden="true"/>
          <span className="orb-core" aria-hidden="true"><Mic size={30}/></span>
          <span className="orb-bars" aria-hidden="true"><i/><i/><i/><i/><i/></span>
        </button>
        <p className="voice-state" aria-live="polite">{voice.listen||phase!=='idle'?label[phase]:'Voice input isn’t supported in this browser'}</p>
      </div>

      <div className="captions" aria-live="polite">
        {heard||said?<>{heard&&<p className="caption-you"><span>You</span>{heard}</p>}{said&&<p className="caption-ai"><span>{first}’s AI</span>{said}</p>}</>
          :note?null:<div className="try"><span>Try asking</span>{prompts.map(p=><button key={p} onClick={()=>{live.current=true;void ask(p);}}>“{p}”</button>)}</div>}
        {note&&<p className="caption-note" role="status">{note}</p>}
      </div>

      {!voice.listen&&<form className="voice-type" onSubmit={submitTyped}><input value={typed} onChange={e=>setTyped(e.target.value.slice(0,500))} placeholder="Type your question" aria-label="Your question"/><button type="submit" disabled={!typed.trim()}>Ask</button></form>}
      <p className="interview-note">AI voice from {first}’s published work. It can make mistakes.</p>
    </section>}
    {bubble&&!open&&<button className="interview-bubble" onClick={show}>Interview me! <span aria-hidden="true">🎙️</span></button>}
    <button ref={trigger} className={'interview-fab'+(open?' open':'')} onClick={()=>open?close():show()} aria-expanded={open} aria-label={open?'End interview':`Interview ${first} by voice (AI)`} title={open?'End':'Interview me!'}>
      {open?<X size={22}/>:<Mic size={22}/>}
    </button>
  </div>;
}
