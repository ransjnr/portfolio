import type {Content} from '@portfolio/content';
import {linkTargets} from './helpers';

/** Text with any linked project or venture names turned into underlined links. */
export function LinkedText({text,content,className}:{text:string;content:Content;className?:string}){
  const targets=linkTargets(content).filter(t=>text.includes(t.name));
  if(!targets.length)return <p className={className}>{text}</p>;
  const pattern=new RegExp(`(${targets.map(t=>t.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})`,'g');
  return <p className={className}>{text.split(pattern).map((part,i)=>{const t=targets.find(x=>x.name===part);return t?<a key={i} className="u" href={t.url} target="_blank" rel="noreferrer">{part}</a>:part;})}</p>;
}
