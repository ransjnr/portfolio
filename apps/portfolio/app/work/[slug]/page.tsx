import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,ArrowUpRight} from 'lucide-react';
import {lines,projectSlug,projectStats,type Entry} from '@portfolio/content';
import {Markdown} from '@portfolio/ui';
import {getContent} from '../../get-content';
import {Page} from '../../ui/chrome';
import {ProjectVisual} from '../../ui/window';
import {asset,initials,splitTitle,stack} from '../../ui/helpers';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};

async function load(slug:string){const {content}=await getContent();const index=content.projects.findIndex(e=>projectSlug(e)===slug);if(index<0)notFound();return {content,index,project:content.projects[index]};}
const host=(url:string)=>{try{return new URL(url).hostname.replace(/^www\./,'')}catch{return ''}};

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;const {content,project}=await load(slug);const {name,tagline}=splitTitle(project.title);
  return {title:`${name} — ${content.profile.name}`,description:project.description||tagline,openGraph:{title:name,description:project.description||tagline,images:project.image?[asset(project.image)]:undefined}};
}

function Icon({name,index,large=false,icon}:{name:string;index:number;large?:boolean;icon?:string}){return <span className={`app-icon tone-${index%4}${large?' app-icon-lg':''}${icon?' has-img':''}`} aria-hidden="true">{icon?<img src={asset(icon)} alt=""/>:initials(name).slice(0,1)}</span>}

export default async function ProjectPage({params}:Props){
  const {slug}=await params;const {content:c,index,project:e}=await load(slug);
  const {name,tagline}=splitTitle(e.title);
  const did=lines(e.contribution),built=stack(e.venue),stats=projectStats(e.stats);
  const count=c.projects.length;const next=count>1?c.projects[(index+1)%count]:undefined;const prev=count>2?c.projects[(index-1+count)%count]:undefined;
  const meta=[e.year,did.slice(0,2).join(' · ')].filter(Boolean);
  const visitLabel=e.linkLabel&&!/^view project$/i.test(e.linkLabel)?e.linkLabel:`Visit ${host(e.url)||'project'}`;
  const facts=[['For',e.client?[e.client]:[]],['What I did',did],['Built with',built]] as [string,string[]][];
  return <Page>
    <article className="case wrap">
      <Link className="case-back" href="/work"><ArrowLeft size={16} aria-hidden="true"/>Work</Link>
      <header className="case-head">
        <h1><Icon name={name} index={index} large icon={e.icon}/>{name}</h1>
        <p className="case-lede">{e.description||tagline}</p>
        {(e.category||meta.length>0)&&<p className="case-meta">{e.category&&<span className="case-pill">{e.category}</span>}{meta.map(m=><span key={m}><i aria-hidden="true"/>{m}</span>)}</p>}
        {(e.url||e.secondaryUrl)&&<div className="case-actions">
          {e.url&&<a className="case-cta" href={asset(e.url)} target="_blank" rel="noreferrer">{visitLabel}<ArrowUpRight size={16} aria-hidden="true"/></a>}
          {e.secondaryUrl&&<a className="case-cta ghost" href={asset(e.secondaryUrl)} target="_blank" rel="noreferrer">{e.secondaryLabel||'Source'}<ArrowUpRight size={16} aria-hidden="true"/></a>}
        </div>}
      </header>

      <figure className={`case-showcase tone-${index%4}`}>
        <div className="case-shot">{e.image?<img src={asset(e.image)} alt={`${name} screenshot`}/>:<ProjectVisual entry={e}/>}</div>
      </figure>

      {stats.length>0&&<dl className="case-stats">{stats.map(s=><div key={s.value+s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>}

      {e.body?.trim()?<div className="case-body">
        <aside className="case-facts">{facts.filter(([,v])=>v.length).map(([k,v])=><div key={k}><h2>{k}</h2><ul>{v.map(x=><li key={x}>{x}</li>)}</ul></div>)}</aside>
        <Markdown source={e.body} className="case-prose"/>
      </div>:facts.some(([,v])=>v.length)&&<div className="case-facts case-facts-row">{facts.filter(([,v])=>v.length).map(([k,v])=><div key={k}><h2>{k}</h2><ul>{v.map(x=><li key={x}>{x}</li>)}</ul></div>)}</div>}

      {next&&<nav className="case-nav" aria-label="More projects">
        <Link className={`case-next tone-${((index+1)%count)%4}`} href={`/work/${projectSlug(next)}`}>
          <div className="case-next-copy">
            <span className="case-next-label">Next project <ArrowRight size={15} aria-hidden="true"/></span>
            <div><h2><Icon name={splitTitle(next.title).name} index={(index+1)%count} icon={next.icon}/><span>{splitTitle(next.title).name}</span></h2><p>{splitTitle(next.title).tagline}</p></div>
          </div>
          <div className="feature-visual"><ProjectVisual entry={next as Entry}/></div>
        </Link>
        <div className="case-nav-row">{prev?<span>Previous: <Link className="u" href={`/work/${projectSlug(prev)}`}>{splitTitle(prev.title).name}</Link></span>:<span/>}<Link className="u" href="/work">All work</Link></div>
      </nav>}
    </article>
  </Page>;
}
