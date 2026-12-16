import {livePosts} from '@portfolio/content';
import {getContent} from '../../get-content';
export const dynamic='force-dynamic';
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
/** RSS 2.0 feed of published posts. */
export async function GET(req:Request){
  const {content:c}=await getContent();const origin=new URL(req.url).origin;
  const items=livePosts(c).map(p=>{const link=`${origin}/articles/${p.id}`;return `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid>${p.date?`<pubDate>${new Date(p.date+'T00:00:00Z').toUTCString()}</pubDate>`:''}<description>${esc(p.excerpt)}</description>${p.tags.map(t=>`<category>${esc(t)}</category>`).join('')}</item>`;}).join('');
  const xml=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(c.profile.name)} — Writing</title><link>${origin}/articles</link><description>${esc(`Articles, notes, stories and highlights by ${c.profile.name}.`)}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml,{headers:{'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'public, max-age=600'}});
}
