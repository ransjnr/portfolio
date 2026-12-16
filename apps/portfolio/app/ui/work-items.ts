import {projectSlug,type Content,type Entry} from '@portfolio/content';
import type {WorkItem} from './work-list';
import {splitTitle,stack} from './helpers';

/** "March 2023 - Present" → "2023–now"; "2025" → "2025". */
export function shortYear(text:string){const years=text.match(/\d{4}/g)||[];return (years[0]||'')+(/present/i.test(text)?'–now':'');}

const venture=(e:Entry):WorkItem=>({key:'s'+e.id,title:e.title,category:'Venture',year:shortYear(e.year),href:e.url||undefined,entry:{...e,venue:''}});

/** Home page list: projects not already featured, then ventures that are not also projects. */
export function workItems(c:Content,skip:Entry[]=[]):WorkItem[]{
  const projects=c.projects.filter(e=>!skip.includes(e)).map(e=>({key:'p'+e.id,title:splitTitle(e.title).name,category:e.category||stack(e.venue)[0]||'Project',year:e.year,href:`/work/${projectSlug(e)}`,entry:e}));
  const taken=new Set(c.projects.map(e=>splitTitle(e.title).name.toLowerCase()));
  return [...projects,...(c.startups||[]).filter(e=>!taken.has(splitTitle(e.title).name.toLowerCase())).map(venture)];
}

/** Work page list (below the project cards): ventures, publications, then talks and tutorials not already listed. */
export function otherWork(c:Content):WorkItem[]{
  const taken=new Set(c.projects.map(e=>splitTitle(e.title).name.toLowerCase()));
  const ventures=(c.startups||[]).filter(e=>!taken.has(splitTitle(e.title).name.toLowerCase())).map(venture);
  const urls=new Set(c.publications.map(e=>e.url).filter(Boolean));
  const papers=c.publications.map(e=>({key:'r'+e.id,title:splitTitle(e.title).name,category:'Publication',year:e.year,href:e.url||undefined,entry:e}));
  const key=(t:string)=>splitTitle(t).name.toLowerCase().split(/\s+/)[0];const paperKeys=new Set(c.publications.map(e=>key(e.title)));
  const talks=[...c.talks.map(e=>[e,'Talk'] as const),...c.tutorials.map(e=>[e,'Article'] as const)].filter(([e])=>!(e.url&&urls.has(e.url))&&!paperKeys.has(key(e.title))).map(([e,category])=>({key:'t'+e.id,title:e.title,category,year:e.year,href:e.url||undefined,entry:e}));
  return [...ventures,...papers,...talks];
}
