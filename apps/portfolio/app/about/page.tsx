import Link from 'next/link';
import type {Metadata} from 'next';
import {newsId} from '@portfolio/content';
import {getContent} from '../get-content';
import {Page} from '../ui/chrome';
import {Collapsible,EntryRow,TimelineRow} from '../ui/rows';
import {LinkedText} from '../ui/linked-text';
import {socials} from '../ui/helpers';
export const dynamic='force-dynamic';

export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:`About — ${content.profile.name}`,description:content.profile.bio};}

/** "Machine Learning Research Scientist" + "Université Paris-Saclay, France" → "I’m a machine learning research scientist at Université Paris-Saclay, France." */
function introLine(role:string,institution:string){
  if(!role)return institution?`I work at ${institution}.`:'';
  const r=role.replace(/\.$/,'').replace(/\b([A-Z])([a-z]+)\b/g,(w)=>w.toLowerCase());
  return `I’m ${/^[aeiou]/i.test(r)?'an':'a'} ${r}${institution?` at ${institution}`:''}.`;
}

export default async function About(){
  const {content:c}=await getContent();const p=c.profile;
  const recognition=[...(c.achievements||[]),...(c.grants||[])];
  const elsewhere=socials(c);
  const paragraphs=p.bio.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
  return <Page content={c}>
    <header className="page-head wrap"><h1>About</h1>{(c.site?.aboutIntro?.trim()||introLine(p.role,p.institution))&&<p>{c.site?.aboutIntro?.trim()||introLine(p.role,p.institution)}</p>}</header>
    <section className="section wrap first" aria-labelledby="hello"><div className="section-head narrow"><h2 id="hello">Hello</h2></div><div className="prose">{paragraphs.map((t,i)=><LinkedText key={i} text={t} content={c}/>)}{c.interests.filter(Boolean).length>0&&<p>My research interests: {c.interests.filter(Boolean).join(', ').replace(/, ([^,]*)$/,' and $1')}.</p>}</div></section>
    {c.experience.length>0&&<section className="section wrap" aria-labelledby="experience"><div className="section-head"><h2 id="experience">Experience</h2></div><Collapsible limit={5} label="Show all experience">{c.experience.map((e,i)=><TimelineRow key={i} item={e}/>)}</Collapsible></section>}
    {c.education.length>0&&<section className="section wrap" aria-labelledby="education"><div className="section-head"><h2 id="education">Education</h2></div>{c.education.map((e,i)=><TimelineRow key={i} item={e}/>)}</section>}
    {recognition.length>0&&<section className="section wrap" aria-labelledby="recognition"><div className="section-head"><h2 id="recognition">Recognition &amp; funding</h2></div>{recognition.map(e=><EntryRow key={e.id} entry={e}/>)}</section>}
    {c.news.length>0&&<section className="section wrap" id="news" aria-labelledby="news-title"><div className="section-head"><h2 id="news-title">News</h2></div>{c.news.map((n,i)=><div className="timeline-row" key={newsId(n,i)}><time>{n.date}</time><div><h3><Link className="u" href={'/news/'+newsId(n,i)}>{n.title}</Link></h3></div></div>)}</section>}
    {elsewhere.length>0&&<section className="section wrap" aria-labelledby="elsewhere"><div className="section-head"><h2 id="elsewhere">Elsewhere</h2></div><ul className="elsewhere">{elsewhere.map(s=><li key={s.label}><a className="u" href={s.url} {...(s.url.startsWith('mailto:')?{}:{target:'_blank',rel:'noreferrer'})}>{s.label}</a></li>)}</ul></section>}
  </Page>;
}
