'use client';
import {useEffect,useRef,useState} from 'react';
import {Mic} from 'lucide-react';

type Turn={role:'user'|'assistant';content:string};
type Phase='idle'|'listening'|'thinking'|'speaking';
type Result={transcript:string};
type Recognition={lang:string;interimResults:boolean;continuous:boolean;start():void;stop():void;abort():void;
  onresult:((e:{results:ArrayLike<ArrayLike<Result>&{isFinal:boolean}>})=>void)|null;onend:(()=>void)|null;onerror:((e:{error:string})=>void)|null};

const phaseLabel:Record<Phase,string>={idle:'Interview me',listening:'Listening — tap to stop',thinking:'Thinking — tap to stop',speaking:'Speaking — tap to stop'};
function recognitionCtor(){const w=window as unknown as {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};return w.SpeechRecognition||w.webkitSpeechRecognition;}
/** Prefer natural-sounding English voices where the browser offers them. */
function pickVoice(){const voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));return voices.find(v=>/natural|neural|online/i.test(v.name))||voices.find(v=>/google/i.test(v.name))||voices.find(v=>v.default)||voices[0];}

/**
 * "Interview me" voice agent: an outlined mic beside "Say hi". Tap, ask a question out loud,
 * and hear the answer; it keeps listening after each answer until tapped again.
 */
export default function VoiceMic({name,hint:hintText='Interview me!'}:{name:string;hint?:string}){
  const first=name.split(/\s+/)[0]||name;
  const [phase,setPhase]=useState<Phase>('idle');
  const [hint,setHint]=useState('');
  const [caption,setCaption]=useState('');
  const history=useRef<Turn[]>([]);
  const rec=useRef<Recognition|null>(null);
  const abort=useRef<AbortController|null>(null);
  const queue=useRef(0),gen=useRef(0),streamDone=useRef(true),live=useRef(false);
  const hintTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);

  useEffect(()=>{
    if('speechSynthesis' in window)speechSynthesis.getVoices();
    let seen=false;try{seen=localStorage.getItem('interview-seen')==='1'}catch{}
    if(!seen){const t=setTimeout(()=>flash(hintText,6000),1800);return()=>{clearTimeout(t);stop();};}
    return()=>stop();
  },[]);// eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{if(phase==='idle')return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')stop();};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);},[phase]);// eslint-disable-line react-hooks/exhaustive-deps

  function flash(text:string,ms=4000){clearTimeout(hintTimer.current);setHint(text);hintTimer.current=setTimeout(()=>setHint(''),ms);}
  function stop(){gen.current++;live.current=false;rec.current?.abort();rec.current=null;abort.current?.abort();if('speechSynthesis' in window)speechSynthesis.cancel();queue.current=0;setPhase('idle');}

  function listen(){
    const Ctor=recognitionCtor();
    if(!Ctor){flash('Voice isn’t supported in this browser. Try Chrome, Edge or Safari.',5000);stop();return;}
    if('speechSynthesis' in window)speechSynthesis.cancel();
    const r=new Ctor();r.lang=navigator.language||'en-US';r.interimResults=true;r.continuous=false;
    let text='';const mine=gen.current;
    r.onresult=e=>{text='';for(let i=0;i<e.results.length;i++)text+=e.results[i][0].transcript;};
    r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){flash('Allow microphone access to interview me.',5000);stop();}};
    r.onend=()=>{if(mine!==gen.current)return;rec.current=null;if(text.trim())void ask(text);else stop();};
    rec.current=r;setPhase('listening');live.current=true;
    try{r.start();}catch{stop();}
  }

  /** Speak finished sentences as soon as they arrive, so the answer starts quickly. */
  function speak(text:string,mine:number,done:()=>void){
    if(!('speechSynthesis' in window)||!text.trim())return;
    const u=new SpeechSynthesisUtterance(text.replace(/[*_#`>|\[\]]/g,'').replace(/https?:\/\/\S+/g,'the link on my site'));
    const v=pickVoice();if(v)u.voice=v;u.rate=1.02;
    queue.current++;u.onend=u.onerror=()=>{if(mine!==gen.current)return;queue.current--;if(queue.current<=0&&streamDone.current)done();};
    speechSynthesis.speak(u);
  }

  async function ask(question:string){
    const q=question.trim();if(!q)return;
    const mine=++gen.current;const turns=[...history.current,{role:'user' as const,content:q}];
    setCaption(`You asked: ${q}`);setPhase('thinking');
    const controller=new AbortController();abort.current=controller;streamDone.current=false;queue.current=0;
    // After the answer has been spoken, listen again so the interview flows hands-free.
    const finished=()=>{if(live.current&&mine===gen.current)listen();};
    let answer='',pending='';
    try{
      const res=await fetch('/api/interview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:turns}),signal:controller.signal});
      if(!res.ok||!res.body){let m='Something went wrong. Please try again.';try{m=(await res.json()).error||m}catch{}throw Error(m);}
      const reader=res.body.getReader();const decoder=new TextDecoder();setPhase('speaking');
      for(;;){
        const {done,value}=await reader.read();if(done)break;
        const chunk=decoder.decode(value,{stream:true});answer+=chunk;pending+=chunk;
        const cut=Math.max(pending.lastIndexOf('. '),pending.lastIndexOf('! '),pending.lastIndexOf('? '),pending.lastIndexOf('\n'));
        if(cut>0){speak(pending.slice(0,cut+1),mine,finished);pending=pending.slice(cut+1);}
      }
      streamDone.current=true;if(pending.trim())speak(pending,mine,finished);
      setCaption(`${first}’s AI: ${answer}`);
      history.current=[...turns,{role:'assistant' as const,content:answer}].slice(-16);
      if(queue.current===0)finished();
    }catch(error){
      streamDone.current=true;if((error as Error).name==='AbortError')return;
      flash((error as Error).message,5000);stop();
    }
  }

  function toggle(){
    try{localStorage.setItem('interview-seen','1')}catch{}
    setHint('');
    if(phase==='idle')listen();else stop();
  }

  return <div className={'voice-mic is-'+phase}>
    <button className="mic-btn" onClick={toggle} aria-pressed={phase!=='idle'} aria-label={phase==='idle'?`Interview ${first} by voice (AI assistant)`:phaseLabel[phase]} title={phaseLabel[phase]}>
      <Mic aria-hidden="true" size={17} strokeWidth={1.75}/>
    </button>
    <svg className="mic-wave" viewBox="0 0 80 12" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 6 Q5 0 10 6 T20 6 T30 6 T40 6 T50 6 T60 6 T70 6 T80 6"/>
    </svg>
    {hint&&<span className="mic-hint" role="status">{hint}</span>}
    <span className="sr-only" aria-live="polite">{caption}</span>
  </div>;
}
