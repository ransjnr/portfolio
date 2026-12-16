import type {Metadata} from 'next';
import {Rss} from 'lucide-react';
import {livePosts} from '@portfolio/content';
import {getContent} from '../get-content';
import {Page} from '../ui/chrome';
import ArticlesIndex from './articles-index';
export const dynamic='force-dynamic';
type Props={searchParams:Promise<{type?:string;tag?:string}>};
export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:`Writing — ${content.profile.name}`,description:`Articles, blog posts, stories and highlights by ${content.profile.name}.`,alternates:{types:{'application/rss+xml':'/articles/rss.xml'}}};}
export default async function Articles({searchParams}:Props){
  const {content:c}=await getContent();const {type,tag}=await searchParams;
  const initial=typeof tag==='string'&&tag?'tag:'+tag.toLowerCase().slice(0,60):typeof type==='string'&&type?'type:'+type:'';
  return <Page content={c}>
    <header className="page-head writing-head wrap">
      <h1>Writing</h1>
      <p>Articles, notes, stories and highlights from my research and engineering work.</p>
      <a className="rss" href="/articles/rss.xml"><Rss aria-hidden="true" size={15} strokeWidth={1.75}/><span className="u">Subscribe by RSS</span></a>
    </header>
    <div className="wrap"><ArticlesIndex posts={livePosts(c)} initial={initial}/></div>
  </Page>;
}
