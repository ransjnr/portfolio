'use client';
import {useEffect,useState} from 'react';
import type {Heading} from '@portfolio/ui';

export function ReadingProgress(){
  const [progress,setProgress]=useState(0);
  useEffect(()=>{let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const body=document.querySelector('.ax-prose');if(!body)return;const r=body.getBoundingClientRect();const total=r.height-window.innerHeight*0.6;setProgress(Math.min(1,Math.max(0,(-r.top+window.innerHeight*0.25)/Math.max(total,1))));});};update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);cancelAnimationFrame(frame)};},[]);
  return <div className="ax-progress" aria-hidden="true"><span style={{transform:`scaleX(${progress})`}}/></div>;
}

export function Contents({items}:{items:Heading[]}){
  const [active,setActive]=useState(items[0]?.id);
  useEffect(()=>{const targets=items.map(h=>document.getElementById(h.id)).filter(Boolean) as HTMLElement[];const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible[0])setActive(visible[0].target.id);},{rootMargin:'-90px 0px -65% 0px'});targets.forEach(t=>observer.observe(t));return()=>observer.disconnect();},[items]);
  return <nav className="ax-toc" aria-label="On this page"><p>On this page</p><ol>{items.map(h=><li key={h.id} className={(h.level===3?'ax-toc-sub ':'')+(active===h.id?'active':'')}><a href={'#'+h.id}>{h.text}</a></li>)}</ol></nav>;
}

export function Share({title}:{title:string}){
  const [copied,setCopied]=useState(false);const [url,setUrl]=useState('');
  useEffect(()=>setUrl(window.location.href.split('#')[0]),[]);
  const enc=encodeURIComponent;
  return <div className="ax-share" aria-label="Share">
    <button onClick={async()=>{try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title,url});return;}await navigator.clipboard.writeText(url);setCopied(true);setTimeout(()=>setCopied(false),1800);}catch{}}} aria-label="Copy link"><svg viewBox="0 0 24 24" aria-hidden="true">{copied?<path d="m5 12 5 5L20 7"/>:<><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></>}</svg><span>{copied?'Copied':'Copy link'}</span></button>
    <a href={`https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`} target="_blank" rel="noreferrer" aria-label="Share on X"><svg viewBox="0 0 24 24" aria-hidden="true" className="ax-fill"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg></a>
    <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noreferrer" aria-label="Share on LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true" className="ax-fill"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-3.88V9.75Z"/></svg></a>
  </div>;
}
