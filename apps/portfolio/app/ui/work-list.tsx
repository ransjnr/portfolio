'use client';
import {useRef,useState} from 'react';
import type {Entry} from '@portfolio/content';
import {ProjectVisual} from './window';
import {Arrow} from './icons';

export type WorkItem={key:string;title:string;category:string;year:string;href?:string;entry:Entry};

/** Numbered rows; on pointer devices a preview of the project follows the cursor. */
export default function WorkList({items,start=1}:{items:WorkItem[];start?:number}){
  const [hover,setHover]=useState<number|null>(null);
  const preview=useRef<HTMLDivElement>(null);
  function move(e:React.PointerEvent){const el=preview.current;if(!el||e.pointerType!=='mouse')return;const x=Math.min(e.clientX+24,window.innerWidth-340),y=Math.min(e.clientY-100,window.innerHeight-230);el.style.left=x+'px';el.style.top=Math.max(12,y)+'px';}
  return <>
    <ol className="work-list" onPointerMove={move} onPointerLeave={()=>setHover(null)}>
      {items.map((item,i)=><li key={item.key} className="work-row" onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(i)}}>
        <span className="num">{String(i+start).padStart(2,'0')}</span>
        <h3>{item.title}</h3>
        <span className="cat">{item.category}</span>
        <span className="yr">{item.year}</span>
        {item.href?<><Arrow/><a className="row-link" href={item.href} {...(/^https?:/.test(item.href)?{target:'_blank',rel:'noreferrer'}:{})} aria-label={item.title}/></>:<span/>}
      </li>)}
    </ol>
    <div ref={preview} className={'preview'+(hover!==null?' on':'')} aria-hidden="true">{hover!==null&&items[hover]&&<ProjectVisual entry={items[hover].entry}/>}</div>
  </>;
}
