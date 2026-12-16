import type {Metadata} from 'next';
import {newsId} from '@portfolio/content';
import {getContent} from '../get-content';
import {Page} from '../ui/chrome';
import {Collapsible,EntryRow,TimelineRow} from '../ui/rows';
import {asset,initials} from '../ui/helpers';
export const dynamic='force-dynamic';

export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:`About — ${content.profile.name}`,description:content.profile.bio};}

export default async function About(){
  const {content:c}=await getContent();const p=c.profile;
  const recognition=[...(c.achievements||[]),...(c.grants||[])];
  return <Page content={c}>
    <section className="about-top wrap" aria-labelledby="about-title">
      <div>
        <h1 id="about-title">{p.name}<span>{p.role}</span></h1>
        {p.institution&&<p className="about-org" style={{marginTop:16,color:'var(--muted)'}}>{p.institution}</p>}
        <p className="bio">{p.bio}</p>
      </div>
      {p.portrait?<img className="portrait" src={asset(p.portrait)} alt={p.name}/>:<div className="portrait portrait-fallback" aria-hidden="true">{initials(p.name)}</div>}
    </section>
    {c.interests.filter(Boolean).length>0&&<section className="section wrap" aria-labelledby="interests"><div className="section-head"><h2 id="interests">Research interests</h2></div><div className="tags">{c.interests.filter(Boolean).map(i=><span key={i}>{i}</span>)}</div></section>}
    {c.experience.length>0&&<section className="section wrap" aria-labelledby="experience"><div className="section-head"><h2 id="experience">Experience</h2></div><Collapsible limit={5} label="Show all experience">{c.experience.map((e,i)=><TimelineRow key={i} item={e}/>)}</Collapsible></section>}
    {c.education.length>0&&<section className="section wrap" aria-labelledby="education"><div className="section-head"><h2 id="education">Education</h2></div>{c.education.map((e,i)=><TimelineRow key={i} item={e}/>)}</section>}
    {recognition.length>0&&<section className="section wrap" aria-labelledby="recognition"><div className="section-head"><h2 id="recognition">Recognition &amp; funding</h2></div>{recognition.map(e=><EntryRow key={e.id} entry={e}/>)}</section>}
    {c.news.length>0&&<section className="section wrap" aria-labelledby="news"><div className="section-head"><h2 id="news">News</h2></div>{c.news.map((n,i)=><div className="timeline-row" key={newsId(n,i)}><time>{n.date}</time><div><h3><a className="u" href={'/news/'+newsId(n,i)}>{n.title}</a></h3></div></div>)}</section>}
  </Page>;
}
