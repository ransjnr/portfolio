import Link from 'next/link';
import type {Metadata} from 'next';
import {siteSettings,formatPostDate,livePosts,readingMinutes,type Content,type Entry} from '@portfolio/content';
import {getContent} from './get-content';
import {Page} from './ui/chrome';
import {Feature} from './ui/feature';
import WorkList from './ui/work-list';
import {workItems} from './ui/work-items';
import {Arrow} from './ui/icons';
import {asset,headline,linkTargets} from './ui/helpers';
export const dynamic='force-dynamic';

export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:content.profile.name,description:content.profile.bio};}

/** Bio with any linked project or venture names turned into inline links. */
function Intro({content:c}:{content:Content}){
  const targets=linkTargets(c).filter(t=>c.profile.bio.includes(t.name));
  if(!targets.length)return <p className="intro">{c.profile.bio}</p>;
  const pattern=new RegExp(`(${targets.map(t=>t.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})`,'g');
  return <p className="intro">{c.profile.bio.split(pattern).map((part,i)=>{const t=targets.find(x=>x.name===part);return t?<a key={i} className="inline" href={t.url} target="_blank" rel="noreferrer"><span className="chip" aria-hidden="true">{t.image?<img src={t.image} alt=""/>:t.name[0]}</span><span className="u">{t.name}</span></a>:part;})}</p>;
}

export default async function Home(){
  const {content:c}=await getContent();
  const [lineOne,lineTwo]=headline(c);
  const s=siteSettings(c);
  const featured=c.projects.slice(0,s.featuredCount);
  const more=workItems(c,featured).slice(0,6);
  const posts=livePosts(c).slice(0,3);
  const papers=c.publications.slice(0,4);
  return <Page content={c}>
    <section className="hero wrap" aria-labelledby="hero-title">
      <h1 id="hero-title">{lineOne}<span>{lineTwo}</span></h1>
      <Intro content={c}/>
      <Link className="more u" href="/about">{s.labelMoreAboutMe}</Link>
    </section>

    {featured.length>0&&<section className="featured wrap" aria-label="Featured work">{featured.map(e=><Feature key={e.id} entry={e}/>)}</section>}

    {more.length>0&&<section className="section wrap" aria-labelledby="more-work">
      <div className="section-head"><h2 id="more-work">{s.labelMoreWork}</h2><Link className="u" href="/work">All work</Link></div>
      <WorkList items={more}/>
    </section>}

    {!!c.skills?.length&&<section className="section wrap" aria-labelledby="how-i-build">
      <div className="section-head"><h2 id="how-i-build">{s.labelHowIBuild}</h2></div>
      <dl>{c.skills.map(s=><div className="spec" key={s.id}><dt>{s.title}</dt><dd>{s.description}</dd></div>)}</dl>
    </section>}

    {posts.length>0&&<section className="section wrap" aria-labelledby="writing">
      <div className="section-head"><h2 id="writing">{s.labelWriting}</h2><Link className="u" href="/articles">All writing</Link></div>
      {posts.map(p=><article className="post-row" key={p.id}><div><h3>{p.title}</h3>{p.excerpt&&<p>{p.excerpt}</p>}<div className="meta">{p.date&&<time dateTime={p.date}>{formatPostDate(p.date)}</time>}{p.date&&<i aria-hidden="true"/>}<span>{readingMinutes(p.body)} min read</span></div></div><Arrow/><Link className="row-link" href={'/articles/'+p.id} aria-label={p.title}/></article>)}
    </section>}

    {s.showResearch&&papers.length>0&&<section className="section wrap" aria-labelledby="research">
      <div className="section-head"><h2 id="research">{s.labelResearch}</h2><Link className="u" href="/work#more-work">All research</Link></div>
      {papers.map(p=><article className="post-row" key={p.id}><div><h3>{p.title}</h3>{p.description&&<p>{p.description}</p>}<div className="meta">{[p.venue,p.year].filter(Boolean).join(' · ')}</div></div>{p.url?<><Arrow/><a className="row-link" href={asset(p.url)} target="_blank" rel="noreferrer" aria-label={p.title}/></>:<span/>}</article>)}
    </section>}
  </Page>;
}
