import type {Content,Entry} from '@portfolio/content';
import type {WorkItem} from './work-list';
import {splitTitle,stack} from './helpers';

/** Projects (minus any already featured), then ventures that are not also listed as projects. */
export function workItems(c:Content,skip:Entry[]=[]):WorkItem[]{
  const taken=new Set(skip.map(e=>splitTitle(e.title).name.toLowerCase()));
  const projects=c.projects.filter(e=>!skip.includes(e)).map(e=>({key:'p'+e.id,title:splitTitle(e.title).name,category:stack(e.venue)[0]||'Project',year:e.year,href:e.url||undefined,entry:e}));
  projects.forEach(p=>taken.add(p.title.toLowerCase()));
  const ventures=(c.startups||[]).filter(e=>!taken.has(splitTitle(e.title).name.toLowerCase())).map(e=>({key:'s'+e.id,title:e.title,category:'Venture',year:(e.year.match(/\d{4}/g)||[]).slice(0,1).join('')+(/present/i.test(e.year)?'–now':''),href:e.url||undefined,entry:{...e,venue:e.venue||e.description}}));
  return [...projects,...ventures];
}
