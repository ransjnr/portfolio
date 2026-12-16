import type {Entry,Timeline} from '@portfolio/content';
import {asset} from './helpers';
import {Arrow} from './icons';

/** Title, description and meta in the list style used for writing and research. */
export function EntryRow({entry,meta}:{entry:Entry;meta?:string}){
  const href=entry.url?asset(entry.url):'';
  return <article className="post-row"><div><h3>{entry.title}</h3>{entry.description&&<p>{entry.description}</p>}{(meta??[entry.venue,entry.year].filter(Boolean).join(' · '))&&<div className="meta">{meta??[entry.venue,entry.year].filter(Boolean).join(' · ')}</div>}</div>{href?<><Arrow/><a className="row-link" href={href} {...(/^https?:/.test(href)?{target:'_blank',rel:'noreferrer'}:{})} aria-label={entry.title}/></>:<span/>}</article>;
}

export function TimelineRow({item}:{item:Timeline}){
  return <div className="timeline-row"><time>{item.date}</time><div><h3>{item.title}</h3>{item.organization&&<p className="org">{item.organization}</p>}{item.description&&<p className="desc">{item.description}</p>}</div></div>;
}

/** Shows the first few rows, with the rest behind a "Show all" disclosure. */
export function Collapsible({children,limit,label}:{children:React.ReactNode[];limit:number;label:string}){
  if(children.length<=limit)return <>{children}</>;
  return <>{children.slice(0,limit)}<details className="more-rows"><summary>{label} ({children.length})</summary>{children.slice(limit)}</details></>;
}
