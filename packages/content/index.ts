import starter from './seed.json';
export type Entry={id:string;title:string;description:string;venue:string;year:string;url:string;image:string;linkLabel?:string;secondaryUrl?:string;secondaryLabel?:string};
export type NewsEntry={id?:string;title:string;date:string;summary?:string;content?:string;image?:string;url?:string;linkLabel?:string;attachment?:string;attachmentLabel?:string};
export type Timeline={title:string;organization:string;date:string;description?:string};

/** Long-form writing: articles, blog posts, stories and highlights. */
export const postTypes=['article','blog','story','highlight'] as const;
export type PostType=typeof postTypes[number];
export const postTypeLabels:Record<PostType,{one:string;many:string}>={article:{one:'Article',many:'Articles'},blog:{one:'Blog',many:'Blog'},story:{one:'Story',many:'Stories'},highlight:{one:'Highlight',many:'Highlights'}};
export type Post={
  /** URL slug, e.g. "building-embedded-ai" → /articles/building-embedded-ai */
  id:string;
  type:PostType;
  title:string;
  /** One- or two-sentence standfirst shown under the title and on cards. */
  excerpt:string;
  /** Markdown body. */
  body:string;
  cover:string;
  coverCaption:string;
  author:string;
  /** ISO date, YYYY-MM-DD. */
  date:string;
  tags:string[];
  featured:boolean;
  /** "draft" posts never appear on the public site, even after publishing. */
  status:'draft'|'ready';
};

export type Content={profile:{name:string;role:string;institution:string;bio:string;email:string;portrait:string;logo?:string;cvUrl:string;github:string;linkedin:string;googleScholar?:string;curius?:string;instagram?:string;headline?:string};interests:string[];education:Timeline[];experience:Timeline[];news:NewsEntry[];publications:Entry[];talks:Entry[];tutorials:Entry[];projects:Entry[];skills?:Entry[];startups?:Entry[];grants?:Entry[];achievements?:Entry[];posts?:Post[]};
export const seed:Content=starter as Content;

export function newsId(entry:NewsEntry,index:number){return entry.id||`news-${index+1}`;}

export function slugify(value:string){return value.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,96)||'untitled';}
export function readingMinutes(markdown:string){const words=markdown.replace(/```[\s\S]*?```/g,' ').replace(/[#>*_`~\-[\]()!]/g,' ').split(/\s+/).filter(Boolean).length;return Math.max(1,Math.round(words/230));}
/** Public, visible posts, newest first. */
export function livePosts(content:Content){return (content.posts||[]).filter(p=>p.status==='ready').sort((a,b)=>(b.date||'').localeCompare(a.date||''));}
export function formatPostDate(date:string,style:'long'|'short'='long'){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return date;const d=new Date(date+'T00:00:00Z');return d.toLocaleDateString('en-US',{timeZone:'UTC',month:style==='long'?'long':'short',day:'numeric',year:'numeric'});}
