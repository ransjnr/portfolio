import type {Content,Entry} from '@portfolio/content';
import {asset} from '../asset';
export {asset};

/** "Name: tagline" → {name, tagline}. Titles without a colon use the whole title for both. */
export function splitTitle(title:string){const i=title.indexOf(':');return i>0?{name:title.slice(0,i).trim(),tagline:title.slice(i+1).trim()}:{name:title,tagline:title};}
/** "Python, C++ · Open source" → ["Python","C++","Open source"] */
export function stack(text:string){return text.split(/\s*[,·•|]\s*/).map(s=>s.trim()).filter(Boolean);}
export const initials=(name:string)=>name.split(/\s+/).filter(Boolean).map(p=>p[0]).slice(0,2).join('').toUpperCase();
export const firstName=(name:string)=>name.trim().split(/\s+/)[0]||name;

/** Headline lines: profile.headline ("line one\nline two"), or a truthful default from name and role. */
export function headline(c:Content){
  const custom=(c.profile.headline||'').trim();
  if(custom){const [a,...b]=custom.split('\n');return [a.trim(),b.join(' ').trim()];}
  return [`I’m ${firstName(c.profile.name)},`,`${c.profile.role.replace(/\.$/,'')||'researcher and engineer'}.`];
}

export type LinkTarget={name:string;url:string;image?:string};
/** Projects and ventures with a link, named the way they appear in prose. */
export function linkTargets(c:Content):LinkTarget[]{
  const all:Entry[]=[...(c.startups||[]),...c.projects];
  return all.filter(e=>e.url).map(e=>({name:splitTitle(e.title).name.replace(/\s+—.*$/,''),url:e.url,image:e.image?asset(e.image):undefined})).filter((t,i,a)=>t.name.length>2&&a.findIndex(x=>x.name===t.name)===i);
}

export type Social={label:string;url:string;icon:'github'|'linkedin'|'scholar'|'curius'|'instagram'|'mail'|'cv'|'rss'};
export function socials(c:Content,{rss=false}:{rss?:boolean}={}):Social[]{
  const p=c.profile;
  return ([['GitHub',p.github,'github'],['LinkedIn',p.linkedin,'linkedin'],['Google Scholar',p.googleScholar||'','scholar'],['Curius',p.curius||'','curius'],['Instagram',p.instagram||'','instagram'],['Email',p.email?'mailto:'+p.email:'','mail'],['CV',p.cvUrl,'cv']] as const)
    .filter(([,url])=>url).map(([label,url,icon])=>({label,url:asset(url),icon} as Social)).concat(rss?[{label:'RSS feed',url:'/articles/rss.xml',icon:'rss'}]:[]);
}
