import type {Metadata} from 'next';
import {siteSettings} from '@portfolio/content';
import {getContent} from '../get-content';
import {Page} from '../ui/chrome';
import {Feature} from '../ui/feature';
import WorkList from '../ui/work-list';
import {otherWork} from '../ui/work-items';
export const dynamic='force-dynamic';

export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:`Work — ${content.profile.name}`,description:`Projects, ventures and research by ${content.profile.name}.`};}

export default async function Work(){
  const {content:c}=await getContent();
  const more=otherWork(c);
  return <Page content={c}>
    <header className="page-head wrap"><h1>Work</h1>{siteSettings(c).workIntro&&<p>{siteSettings(c).workIntro}</p>}</header>
    {c.projects.length>0&&<section className="featured wrap work-cards" aria-label="Projects">{c.projects.map(e=><Feature key={e.id} entry={e}/>)}</section>}
    {more.length>0&&<section className="section wrap" id="more-work" aria-labelledby="more-work-title"><div className="section-head"><h2 id="more-work-title">More work</h2></div><WorkList items={more}/></section>}
  </Page>;
}
