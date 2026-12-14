import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {livePosts,postTypeLabels} from '@portfolio/content';
import {Markdown,headings} from '@portfolio/ui';
import Navigation from '../../navigation';
import {getContent} from '../../get-content';
import {asset} from '../../asset';
import {Avatar,Cover,Eyebrow,Footer,Meta,PostCard} from '../parts';
import {Contents,ReadingProgress,Share} from '../reader';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};

async function load(slug:string){const {content}=await getContent();const posts=livePosts(content);const post=posts.find(p=>p.id===slug);if(!post)notFound();return {content,posts,post};}

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;const {content,post}=await load(slug);
  const image=post.cover?asset(post.cover):undefined;
  return {title:`${post.title} — ${content.profile.name}`,description:post.excerpt||post.title,openGraph:{type:'article',title:post.title,description:post.excerpt,publishedTime:post.date||undefined,authors:[post.author||content.profile.name],tags:post.tags,images:image?[image]:undefined},twitter:{card:image?'summary_large_image':'summary',title:post.title,description:post.excerpt}};
}

export default async function PostPage({params}:Props){
  const {slug}=await params;const {content:c,posts,post}=await load(slug);
  const author=post.author||c.profile.name;const isOwner=author===c.profile.name;
  const toc=headings(post.body);
  const related=[...posts.filter(p=>p.id!==post.id&&p.type===post.type),...posts.filter(p=>p.id!==post.id&&p.type!==post.type&&p.tags.some(t=>post.tags.includes(t))),...posts.filter(p=>p.id!==post.id)].filter((p,i,a)=>a.indexOf(p)===i).slice(0,3);
  return <><Navigation name={c.profile.name} logo={c.profile.logo}/><ReadingProgress/>
    <main className="ax ax-post">
      <header className="ax-post-head">
        <nav className="ax-crumbs" aria-label="Breadcrumb"><a href="/articles">Journal</a><span aria-hidden="true">/</span><a href={'/articles?type='+post.type}>{postTypeLabels[post.type].many}</a></nav>
        <Eyebrow type={post.type}/>
        <h1>{post.title}</h1>
        {post.excerpt&&<p className="ax-dek">{post.excerpt}</p>}
        <div className="ax-byline">
          <div className="ax-byline-who"><Avatar name={author} portrait={isOwner?c.profile.portrait:undefined}/><div><strong>{author}</strong>{isOwner&&c.profile.role&&<span>{c.profile.role}</span>}</div></div>
          <Meta post={post}/>
          <Share title={post.title}/>
        </div>
      </header>
      <figure className="ax-hero">
        <Cover post={post} priority className="ax-cover ax-cover-hero"/>
        {post.coverCaption&&<figcaption>{post.coverCaption}</figcaption>}
      </figure>
      <div className={'ax-body'+(toc.length>1?' has-toc':'')}>
        {toc.length>1&&<aside className="ax-body-aside"><Contents items={toc}/></aside>}
        <article className="ax-article">
          <Markdown source={post.body} className="ax-prose"/>
          {post.tags.length>0&&<ul className="ax-tags" aria-label="Tags">{post.tags.map(t=><li key={t}><a href={'/articles?tag='+encodeURIComponent(t)}>#{t}</a></li>)}</ul>}
          <div className="ax-endcard">
            <Avatar name={author} portrait={isOwner?c.profile.portrait:undefined}/>
            <div><span className="ax-endcard-label">Written by</span><strong>{author}</strong>{isOwner&&<p>{[c.profile.role,c.profile.institution].filter(Boolean).join(' · ')}</p>}</div>
            <Share title={post.title}/>
          </div>
        </article>
      </div>
      {related.length>0&&<section className="ax-related" aria-labelledby="ax-related"><div className="ax-section-head"><h2 id="ax-related">Keep reading</h2><a href="/articles">All posts <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a></div><div className="ax-grid">{related.map(p=><PostCard key={p.id} post={p}/>)}</div></section>}
    </main>
    <Footer name={c.profile.name}/>
  </>;
}
