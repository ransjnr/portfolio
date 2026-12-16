'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {House,Layers,Moon,PenLine,Sun,User} from 'lucide-react';

const items=[['/','Home',House],['/work','Work',Layers],['/articles','Writing',PenLine],['/about','About',User]] as const;
const accents=['blue','green','amber','rose'] as const;

export default function Dock(){
  const path=usePathname()||'/';
  const [theme,setTheme]=useState<'dark'|'light'>('dark');
  const [accent,setAccent]=useState<string>('blue');
  useEffect(()=>{const d=document.documentElement;setTheme(d.dataset.theme==='light'?'light':'dark');setAccent(d.dataset.accent||'blue');},[]);
  const active=(href:string)=>href==='/'?path==='/':path===href||path.startsWith(href+'/');
  function toggleTheme(){const next=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('portfolio-theme',next)}catch{}setTheme(next);}
  function cycleAccent(){const next=accents[(accents.indexOf(accent as typeof accents[number])+1)%accents.length];const d=document.documentElement;if(next==='blue')delete d.dataset.accent;else d.dataset.accent=next;try{localStorage.setItem('portfolio-accent',next==='blue'?'':next)}catch{}setAccent(next);}
  return <nav className="dock" aria-label="Main">
    {items.map(([href,label,Icon])=>{const on=active(href);return <a key={href} href={href} aria-current={on?'page':undefined} title={label}><Icon aria-hidden="true" strokeWidth={1.75}/>{on?<span className="label">{label}</span>:<span className="sr-only">{label}</span>}</a>})}
    <span className="sep" aria-hidden="true"/>
    <button onClick={cycleAccent} title="Change accent colour" aria-label={`Accent colour: ${accent}. Change`}><span className="dot"/></button>
    <button onClick={toggleTheme} title={theme==='dark'?'Light mode':'Dark mode'} aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'}>{theme==='dark'?<Moon aria-hidden="true" strokeWidth={1.75}/>:<Sun aria-hidden="true" strokeWidth={1.75}/>}</button>
  </nav>;
}
