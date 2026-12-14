'use client';
import {useEffect,useMemo,useState} from 'react';
import {postTypeLabels,postTypes,type Post,type PostType} from '@portfolio/content';
import {Cover,Eyebrow,Meta,PostCard,toneStyle} from './parts';

type Filter=PostType|'all';

export default function ArticlesIndex({posts,initialType,initialTag}:{posts:Post[];initialType:Filter;initialTag:string}){
  const [type,setType]=useState<Filter>(initialType);
  const [tag,setTag]=useState(initialTag);
  const [query,setQuery]=useState('');
  useEffect(()=>{const url=new URL(window.location.href);type==='all'?url.searchParams.delete('type'):url.searchParams.set('type',type);tag?url.searchParams.set('tag',tag):url.searchParams.delete('tag');window.history.replaceState(null,'',url);},[type,tag]);
  const counts=useMemo(()=>Object.fromEntries(postTypes.map(t=>[t,posts.filter(p=>p.type===t).length])) as Record<PostType,number>,[posts]);
  const q=query.trim().toLowerCase();
  const matches=posts.filter(p=>(type==='all'||p.type===type)&&(!tag||p.tags.some(t=>t.toLowerCase()===tag.toLowerCase()))&&(!q||[p.title,p.excerpt,p.tags.join(' '),postTypeLabels[p.type].one].join(' ').toLowerCase().includes(q)));
  const browsing=type==='all'&&!q&&!tag;

  const lead=browsing?(posts.find(p=>p.featured)||posts[0]):undefined;
  const side=browsing?posts.filter(p=>p!==lead).sort((a,b)=>Number(b.featured)-Number(a.featured)).slice(0,3):[];
  const railCandidates=browsing?posts.filter(p=>p.type==='highlight'&&p!==lead&&!side.includes(p)):[];
  const highlights=railCandidates.length>=3?railCandidates:[];
  const rest=browsing?posts.filter(p=>p!==lead&&!side.includes(p)&&!highlights.includes(p)):matches;

  return <>
    <div className="ax-toolbar">
      <div className="ax-tabs" role="tablist" aria-label="Filter by type">
        <button role="tab" aria-selected={type==='all'} onClick={()=>setType('all')}>All<span>{posts.length}</span></button>
        {postTypes.filter(t=>counts[t]).map(t=><button key={t} role="tab" aria-selected={type===t} style={toneStyle(t)} onClick={()=>setType(t)}><i/>{postTypeLabels[t].many}<span>{counts[t]}</span></button>)}
      </div>
      <label className="ax-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Search the journal" aria-label="Search articles" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    </div>
    {tag&&<div className="ax-filter-note">Tagged <strong>#{tag}</strong><button onClick={()=>setTag('')} aria-label="Clear tag filter">Clear ✕</button></div>}

    {lead&&<section className="ax-lead" aria-label="Featured">
      <a className="ax-lead-main" href={'/articles/'+lead.id}>
        <Cover post={lead} priority className="ax-cover ax-cover-lead"/>
        <div className="ax-lead-copy">
          <Eyebrow type={lead.type}>{lead.featured?'Featured · ':''}{postTypeLabels[lead.type].one}</Eyebrow>
          <h2>{lead.title}</h2>
          {lead.excerpt&&<p>{lead.excerpt}</p>}
          <div className="ax-lead-foot"><Meta post={lead}/><span className="ax-arrow" aria-hidden="true">Read <svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span></div>
        </div>
      </a>
      {side.length>0&&<ol className="ax-lead-side">{side.map((p,i)=><li key={p.id}><a href={'/articles/'+p.id}><span className="ax-index-no">{String(i+1).padStart(2,'0')}</span><div><Eyebrow type={p.type}/><h3>{p.title}</h3><Meta post={p}/></div><Cover post={p} className="ax-cover ax-cover-thumb"/></a></li>)}</ol>}
    </section>}

    {highlights.length>0&&<section className="ax-rail-section" aria-labelledby="ax-highlights">
      <div className="ax-section-head"><h2 id="ax-highlights">Highlights</h2><button onClick={()=>setType('highlight')}>View all <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></div>
      <div className="ax-rail">{highlights.map(p=><a key={p.id} className="ax-tile" href={'/articles/'+p.id}><Cover post={p}/><div className="ax-tile-copy"><Eyebrow type={p.type}/><h3>{p.title}</h3></div></a>)}</div>
    </section>}

    {(rest.length>0||!browsing||!posts.length)&&<section className="ax-latest" aria-labelledby="ax-latest">
      <div className="ax-section-head"><h2 id="ax-latest">{browsing?'Latest':q?`Results for “${query.trim()}”`:type==='all'?'All posts':postTypeLabels[type].many}</h2><span>{rest.length} {rest.length===1?'post':'posts'}</span></div>
      {rest.length?<div className="ax-grid">{rest.map(p=><PostCard key={p.id} post={p}/>)}</div>
        :<div className="ax-empty">{posts.length?<><h3>Nothing matches yet.</h3><p>Try a different search or filter.</p><button onClick={()=>{setQuery('');setType('all');setTag('')}}>Show everything</button></>:<><h3>The first story is on its way.</h3><p>New articles, stories and highlights will appear here.</p></>}</div>}
    </section>}
  </>;
}
