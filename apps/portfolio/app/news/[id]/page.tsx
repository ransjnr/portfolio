import Link from 'next/link';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {newsId} from '@portfolio/content';
import {getContent} from '../../get-content';
import {Page} from '../../ui/chrome';
import {asset} from '../../ui/helpers';
export const dynamic='force-dynamic';
type Props={params:Promise<{id:string}>};
async function article(id:string){const {content}=await getContent();const news=content.news.find((n,i)=>newsId(n,i)===id);if(!news)notFound();return {content,news};}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {id}=await params;const {content,news}=await article(id);return {title:`${news.summary||news.title} — ${content.profile.name}`,description:news.summary||news.title};}
export default async function NewsPage({params}:Props){
  const {id}=await params;const {content:c,news:n}=await article(id);
  const others=c.news.map((news,index)=>({news,id:newsId(news,index)})).filter(item=>item.id!==id).slice(0,3);
  return <Page content={c}>
    <article className="reading wrap">
      <Link className="back u" href="/about#news">← All news</Link>
      <h1>{n.summary||n.title}</h1>
      {n.date&&<time>{n.date}</time>}
      {n.summary&&n.summary!==n.title&&<p className="lede">{n.title}</p>}
      {n.image&&<img className="cover" src={asset(n.image)} alt=""/>}
      <div className="body">{(n.content||n.title).split(/\n\s*\n/).filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</div>
      {(n.url||n.attachment)&&<div className="links">{n.url&&<a className="u" href={n.url} target="_blank" rel="noreferrer">{n.linkLabel||'Read more'}</a>}{n.attachment&&<a className="u" href={asset(n.attachment)} target="_blank" rel="noreferrer">{n.attachmentLabel||'Download attachment'}</a>}</div>}
    </article>
    {others.length>0&&<section className="section wrap" aria-labelledby="more-news"><div className="section-head"><h2 id="more-news">More news</h2></div>{others.map(o=><div className="timeline-row" key={o.id}><time>{o.news.date}</time><div><h3><Link className="u" href={'/news/'+o.id}>{o.news.summary||o.news.title}</Link></h3></div></div>)}</section>}
  </Page>;
}
