import type {Metadata} from 'next';
import {getContent} from '../get-content';
import {Page} from '../ui/chrome';
import {Feature} from '../ui/feature';
import WorkList from '../ui/work-list';
import {EntryRow} from '../ui/rows';
import {splitTitle} from '../ui/helpers';
export const dynamic='force-dynamic';

export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:`Work — ${content.profile.name}`,description:`Projects, ventures, publications and talks by ${content.profile.name}.`};}

export default async function Work(){
  const {content:c}=await getContent();
  const ventures=(c.startups||[]).map(e=>({key:e.id,title:splitTitle(e.title).name,category:e.venue||'Venture',year:e.year,href:e.url||undefined,entry:{...e,venue:e.venue||e.description}}));
  const talks=[...c.talks,...c.tutorials];
  return <Page content={c}>
    <header className="page-head wrap"><h1>Work<span>.</span></h1><p>Projects, ventures, research and talks.</p></header>
    {c.projects.length>0&&<section className="section wrap" aria-labelledby="projects"><div className="section-head"><h2 id="projects">Projects</h2><span className="count">{c.projects.length}</span></div><div className="featured" style={{paddingTop:40}}>{c.projects.map(e=><Feature key={e.id} entry={e}/>)}</div></section>}
    {ventures.length>0&&<section className="section wrap" id="ventures" aria-labelledby="ventures-title"><div className="section-head"><h2 id="ventures-title">Ventures</h2></div><WorkList items={ventures}/></section>}
    {c.publications.length>0&&<section className="section wrap" id="publications" aria-labelledby="publications-title"><div className="section-head"><h2 id="publications-title">Publications</h2></div>{c.publications.map(e=><EntryRow key={e.id} entry={e}/>)}</section>}
    {talks.length>0&&<section className="section wrap" id="talks" aria-labelledby="talks-title"><div className="section-head"><h2 id="talks-title">Talks &amp; tutorials</h2></div>{talks.map(e=><EntryRow key={e.id} entry={e}/>)}</section>}
  </Page>;
}
