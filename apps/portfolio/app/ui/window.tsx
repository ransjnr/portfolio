import type {Entry} from '@portfolio/content';
import {asset,splitTitle,stack} from './helpers';

function hash(s:string){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}

/** A project visual: the uploaded screenshot, or a generated window listing the project's stack. */
export function ProjectVisual({entry}:{entry:Entry}){
  if(entry.image)return <img src={asset(entry.image)} alt="" loading="lazy"/>;
  const {name}=splitTitle(entry.title);const items=stack(entry.venue).filter(s=>s.length<28).slice(0,8);
  const h=hash(entry.id||entry.title);
  const pts=Array.from({length:13},(_,i)=>`${(i/12)*100},${55-((Math.sin(i*0.9+(h%7))+Math.sin(i*0.37+(h%11)))*14+(i/12)*18)}`).join(' ');
  return <div className="window" aria-hidden="true">
    <div className="window-bar"><i/><i/><i/><span>{name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}</span></div>
    <div className="window-body">
      <p><b>›</b> {name}</p>
      {items.length>1?<div className="stack">{items.map(s=><span key={s}>{s}</span>)}</div>:entry.description?<p className="window-text">{entry.description}</p>:null}
      <div className="window-graph"><svg viewBox="0 0 100 80" preserveAspectRatio="none"><polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="1.2" vectorEffect="non-scaling-stroke"/></svg></div>
    </div>
  </div>;
}
