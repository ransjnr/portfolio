'use client';
import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from 'react';
import Link from 'next/link';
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
  const nav=useRef<HTMLElement>(null);
  const pill=useRef<HTMLSpanElement>(null);
  // The highlight pill slides to the active item and follows its width as the label expands.
  useEffect(()=>{
    const link=nav.current?.querySelector<HTMLElement>('a[aria-current="page"]');const el=pill.current;if(!el)return;
    if(!link){el.style.opacity='0';return;}
    const place=()=>{el.style.opacity='1';el.style.transform=`translateX(${link.offsetLeft}px)`;el.style.width=link.offsetWidth+'px';};
    place();const observer=new ResizeObserver(place);observer.observe(link);return()=>observer.disconnect();
  },[path]);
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
  /** Cross-fade colour changes where the View Transitions API exists. */
  function fade(apply:()=>void){const doc=document as Document&{startViewTransition?:(cb:()=>void)=>unknown};if(doc.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)doc.startViewTransition(apply);else apply();}
  function toggleTheme(){const next=theme==='dark'?'light':'dark';fade(()=>{document.documentElement.dataset.theme=next;});try{localStorage.setItem('portfolio-theme',next)}catch{}setTheme(next);}
  function choose(id:AccentId){const d=document.documentElement;fade(()=>{if(id===defaultAccent)delete d.dataset.accent;else d.dataset.accent=id;});try{localStorage.setItem('portfolio-accent',id===defaultAccent?'':id)}catch{}setAccent(id);}
  function arrows(e:KeyboardEvent<HTMLDivElement>){
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5}[e.key];if(!step)return;e.preventDefault();
    const i=accents.findIndex(a=>a.id===accent);const next=accents[(i+step+accents.length)%accents.length];choose(next.id);
    wrap.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus();
  }
  const current=accents.find(a=>a.id===accent)!;
  return <nav className="dock" aria-label="Main" ref={nav}>
    <span className="dock-pill" ref={pill} aria-hidden="true"/>
    {items.map(([href,label,Icon])=>{const on=active(href);return <Link key={href} href={href} aria-current={on?'page':undefined} title={label}><Icon aria-hidden="true" strokeWidth={1.75}/><span className="label">{label}</span></Link>})}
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
