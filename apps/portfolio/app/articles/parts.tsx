import type {CSSProperties} from 'react';
import {formatPostDate,postTypeLabels,readingMinutes,type Post,type PostType} from '@portfolio/content';
import {asset} from '../asset';

export const tone:Record<PostType,string>={article:'var(--ax-article)',blog:'var(--ax-blog)',story:'var(--ax-story)',highlight:'var(--ax-highlight)'};
export const toneStyle=(type:PostType)=>({'--tone':tone[type]}) as CSSProperties;

function hash(value:string){let h=2166136261;for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}

/** Cover image, or generated artwork in the post's tone when none was uploaded. */
export function Cover({post,priority=false,className='ax-cover'}:{post:Post;priority?:boolean;className?:string}){
  if(post.cover)return <div className={className} style={toneStyle(post.type)}><img src={asset(post.cover)} alt="" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined}/></div>;
  const h=hash(post.id||post.title);const angle=h%360;const x=20+(h>>3)%60;const y=20+(h>>9)%60;
  return <div className={className+' ax-cover-art'} style={{...toneStyle(post.type),'--a':`${angle}deg`,'--x':`${x}%`,'--y':`${y}%`} as CSSProperties} aria-hidden="true">
    <span className="ax-cover-grid"/><span className="ax-cover-orb"/><span className="ax-cover-mark">{postTypeLabels[post.type].one}</span>
  </div>;
}

export function Eyebrow({type,children}:{type:PostType;children?:React.ReactNode}){return <span className="ax-eyebrow" style={toneStyle(type)}><i/>{children??postTypeLabels[type].one}</span>}

export function Meta({post}:{post:Post}){return <span className="ax-meta">{post.date&&<time dateTime={post.date}>{formatPostDate(post.date)}</time>}{post.date&&<span aria-hidden="true">·</span>}<span>{readingMinutes(post.body)} min read</span></span>}

export function PostCard({post,size='md'}:{post:Post;size?:'md'|'sm'}){
  return <a className={'ax-card ax-card-'+size} href={'/articles/'+post.id}>
    <Cover post={post}/>
    <div className="ax-card-body">
      <Eyebrow type={post.type}/>
      <h3>{post.title}</h3>
      {size==='md'&&post.excerpt&&<p>{post.excerpt}</p>}
      <Meta post={post}/>
    </div>
  </a>;
}

export function Avatar({name,portrait}:{name:string;portrait?:string}){const initials=name.split(/\s+/).filter(Boolean).map(p=>p[0]).slice(0,2).join('');return portrait?<img className="ax-avatar" src={asset(portrait)} alt=""/>:<span className="ax-avatar" aria-hidden="true">{initials}</span>}

export function Footer({name}:{name:string}){return <footer className="ax-footer"><div><strong>{name}</strong><span>Journal</span></div><nav aria-label="Footer"><a href="/">Home</a><a href="/#papers">Publications</a><a href="/#projects">Projects</a><a href="/articles">Articles</a></nav><small>© {new Date().getFullYear()} {name}</small></footer>}
