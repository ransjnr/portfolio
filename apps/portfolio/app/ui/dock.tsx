'use client';
import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from 'react';
import {usePathname} from 'next/navigation';
import {House,Layers,Moon,PenLine,Sun,User} from 'lucide-react';
import {accents,defaultAccent,type AccentId} from './accents';

const items=[['/','Home',House],['/work','Work',Layers],['/articles','Writing',PenLine],['/about','About',User]] as const;

export default function Dock(){
  const path=usePathname()||'/';
  const [theme,setTheme]=useState<'dark'|'light'>('dark');
  const [accent,setAccent]=useState<AccentId>(defaultAccent);
  const [open,setOpen]=useState(false);
  const wrap=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{const d=document.documentElement;setTheme(d.dataset.theme==='light'?'light':'dark');const a=d.dataset.accent as AccentId|undefined;if(a&&accents.some(x=>x.id===a))setAccent(a);},[]);
  useEffect(()=>{
    if(!open)return;
    // Focus the selected swatch, close on Escape or a click outside.
    wrap.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    const key=(e:globalThis.KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus();}};
    const down=(e:PointerEvent)=>{if(!wrap.current?.contains(e.target as Node))setOpen(false);};
    document.addEventListener('keydown',key);document.addEventListener('pointerdown',down);
    return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',down);};
  },[open]);
  const active=(href:string)=>href==='/'?path==='/':path===href||path.startsWith(href+'/');
  function toggleTheme(){const next=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('portfolio-theme',next)}catch{}setTheme(next);}
  function choose(id:AccentId){const d=document.documentElement;if(id===defaultAccent)delete d.dataset.accent;else d.dataset.accent=id;try{localStorage.setItem('portfolio-accent',id===defaultAccent?'':id)}catch{}setAccent(id);}
  function arrows(e:KeyboardEvent<HTMLDivElement>){
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5}[e.key];if(!step)return;e.preventDefault();
    const i=accents.findIndex(a=>a.id===accent);const next=accents[(i+step+accents.length)%accents.length];choose(next.id);
    wrap.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus();
  }
  const current=accents.find(a=>a.id===accent)!;
  return <nav className="dock" aria-label="Main">
    {items.map(([href,label,Icon])=>{const on=active(href);return <a key={href} href={href} aria-current={on?'page':undefined} title={label}><Icon aria-hidden="true" strokeWidth={1.75}/>{on?<span className="label">{label}</span>:<span className="sr-only">{label}</span>}</a>})}
    <span className="sep" aria-hidden="true"/>
    <div className="dock-accent" ref={wrap}>
      <button ref={trigger} onClick={()=>setOpen(!open)} aria-expanded={open} aria-haspopup="true" title="Accent colour" aria-label={`Accent colour: ${current.label}`}><span className="dot"/></button>
      {open&&<div className="swatches" role="radiogroup" aria-label="Accent colour" onKeyDown={arrows}>
        {accents.map(a=><button key={a.id} data-id={a.id} role="radio" aria-checked={a.id===accent} aria-label={a.label} title={a.label} tabIndex={a.id===accent?0:-1} style={{'--sw-dark':a.dark,'--sw-light':a.light} as CSSProperties} onClick={()=>{choose(a.id);setOpen(false);trigger.current?.focus();}}/>)}
      </div>}
    </div>
    <button onClick={toggleTheme} title={theme==='dark'?'Light mode':'Dark mode'} aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'}>{theme==='dark'?<Moon aria-hidden="true" strokeWidth={1.75}/>:<Sun aria-hidden="true" strokeWidth={1.75}/>}</button>
  </nav>;
}
