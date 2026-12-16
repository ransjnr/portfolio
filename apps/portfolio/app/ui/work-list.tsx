'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import type {Entry} from '@portfolio/content';
import {ProjectVisual} from './window';
import {Arrow} from './icons';

export type WorkItem={key:string;title:string;category:string;year:string;href?:string;entry:Entry};

/** Numbered rows; on pointer devices a preview of the project follows the cursor. */
export default function WorkList({items,start=1}:{items:WorkItem[];start?:number}){
  const [hover,setHover]=useState<number|null>(null);
  const preview=useRef<HTMLDivElement>(null);
  // The preview eases toward the cursor each frame instead of snapping to it.
  const target=useRef({x:0,y:0}),pos=useRef({x:0,y:0,set:false}),frame=useRef(0);
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  function tick(){const el=preview.current;if(!el)return;const t=target.current,p=pos.current;p.x+=(t.x-p.x)*0.18;p.y+=(t.y-p.y)*0.18;el.style.transform=`translate3d(${p.x}px,${p.y}px,0)`;if(Math.abs(t.x-p.x)+Math.abs(t.y-p.y)>0.5)frame.current=requestAnimationFrame(tick);}
  function move(e:React.PointerEvent){if(e.pointerType!=='mouse')return;target.current={x:Math.min(e.clientX+24,innerWidth-340),y:Math.max(12,Math.min(e.clientY-100,innerHeight-230))};if(!pos.current.set){pos.current={...target.current,set:true};}cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(tick);}
  return <>
    <ol className="work-list" onPointerMove={move} onPointerLeave={()=>setHover(null)}>
      {items.map((item,i)=><li key={item.key} className="work-row" onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(i)}}>
        <span className="num">{String(i+start).padStart(2,'0')}</span>
        <h3>{item.title}</h3>
        <span className="cat">{item.category}</span>
        <span className="yr">{item.year}</span>
        {item.href?<><Arrow/>{/^https?:/.test(item.href)?<a className="row-link" href={item.href} target="_blank" rel="noreferrer" aria-label={`${item.title} (opens in a new tab)`}/>:<Link className="row-link" href={item.href} aria-label={item.title}/>}</>:<span/>}
      </li>)}
    </ol>
    <div ref={preview} className={'preview'+(hover!==null?' on':'')} aria-hidden="true"><div className="preview-card">{hover!==null&&items[hover]&&<ProjectVisual entry={items[hover].entry}/>}</div></div>
  </>;
}
