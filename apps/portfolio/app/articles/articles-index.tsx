'use client';
import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {postTypeLabels,postTypes,readingMinutes,type Post} from '@portfolio/content';
import {Arrow} from '../ui/icons';

/** "type:story" or "tag:react", or "" for all posts. */
type Filter=string;
const shortDate=(date:string)=>/^\d{4}-\d{2}-\d{2}$/.test(date)?new Date(date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):date;

export default function ArticlesIndex({posts,initial}:{posts:Post[];initial:Filter}){
  const [filter,setFilter]=useState<Filter>(initial);
  // Pills: post formats that have posts (when more than one is used), then tags by how often they appear.
  const pills=useMemo(()=>{
    const types=postTypes.filter(t=>posts.some(p=>p.type===t));
    const counts=new Map<string,{label:string;n:number}>();
    for(const p of posts)for(const t of p.tags){const k=t.toLowerCase();counts.set(k,{label:counts.get(k)?.label||t,n:(counts.get(k)?.n||0)+1});}
    return [...(types.length>1?types.map(t=>({key:'type:'+t,label:postTypeLabels[t].many})):[]),...[...counts].sort((a,b)=>b[1].n-a[1].n).map(([k,v])=>({key:'tag:'+k,label:v.label}))];
  },[posts]);
  useEffect(()=>{const url=new URL(window.location.href);url.searchParams.delete('type');url.searchParams.delete('tag');const [kind,value]=filter.split(':');if(value)url.searchParams.set(kind,value);window.history.replaceState(null,'',url);},[filter]);
  const [kind,value]=filter.split(':');
  const shown=posts.filter(p=>!value||(kind==='type'?p.type===value:p.tags.some(t=>t.toLowerCase()===value)));
  const years=[...new Set(shown.map(p=>p.date.slice(0,4)||'Undated'))];

  if(!posts.length)return <p className="writing-empty">The first piece is on its way.</p>;
  return <>
    {pills.length>0&&<div className="pills" role="group" aria-label="Filter posts">
      <button aria-pressed={!value} onClick={()=>setFilter('')}>All</button>
      {pills.map(p=><button key={p.key} aria-pressed={filter===p.key} onClick={()=>setFilter(filter===p.key?'':p.key)}>{p.label}</button>)}
    </div>}
    <div className="year-groups list-fade" key={filter}>
      {years.map(year=><section className="year-group" key={year} aria-label={year}>
        <h2 className="year">{year}</h2>
        <div>{shown.filter(p=>(p.date.slice(0,4)||'Undated')===year).map(p=><article className="post-row" key={p.id}>
          <div>
            <h3>{p.title}</h3>
            {p.excerpt&&<p>{p.excerpt}</p>}
            <div className="meta">{p.date&&<><time dateTime={p.date}>{shortDate(p.date)}</time><i aria-hidden="true"/></>}<span>{readingMinutes(p.body)} min read</span>{p.tags.length>0&&<><i aria-hidden="true"/><span>{p.tags.join(', ')}</span></>}</div>
          </div>
          <Arrow/>
          <Link className="row-link" href={'/articles/'+p.id} aria-label={p.title}/>
        </article>)}</div>
      </section>)}
      {!shown.length&&<p className="writing-empty">Nothing here yet. <button className="u" onClick={()=>setFilter('')}>Show all posts</button></p>}
    </div>
  </>;
}
