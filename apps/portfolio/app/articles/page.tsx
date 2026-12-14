import type {Metadata} from 'next';
import {livePosts,postTypes,type PostType} from '@portfolio/content';
import Navigation from '../navigation';
import {getContent} from '../get-content';
import ArticlesIndex from './articles-index';
import {Footer} from './parts';
export const dynamic='force-dynamic';
type Props={searchParams:Promise<{type?:string;tag?:string}>};
export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();return {title:`Journal — ${content.profile.name}`,description:`Articles, blog posts, stories and highlights by ${content.profile.name}.`};}
export default async function Articles({searchParams}:Props){
  const {content:c}=await getContent();const {type,tag}=await searchParams;
  const posts=livePosts(c);
  const initialType=(postTypes as readonly string[]).includes(type||'')?type as PostType:'all';
  return <><Navigation name={c.profile.name} logo={c.profile.logo}/>
    <main className="ax ax-index">
      <header className="ax-masthead">
        <p className="ax-kicker">The Journal</p>
        <h1>Articles, stories<br/><span>&amp; highlights.</span></h1>
        <p className="ax-lede">Research notes, engineering deep-dives, field stories and milestones from {c.profile.name}{c.profile.role?<> — {c.profile.role.replace(/\.$/,'')}</>:null}.</p>
      </header>
      <ArticlesIndex posts={posts} initialType={initialType} initialTag={typeof tag==='string'?tag.slice(0,60):''}/>
    </main>
    <Footer name={c.profile.name}/>
  </>;
}
