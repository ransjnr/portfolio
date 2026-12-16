import starter from './seed.json';
export type Entry={id:string;title:string;description:string;venue:string;year:string;url:string;image:string;linkLabel?:string;secondaryUrl?:string;secondaryLabel?:string;
  /** Project case-study fields (optional). */
  category?:string;client?:string;contribution?:string;stats?:string;body?:string;
  /** Square app icon or logo shown beside the project name. */
  icon?:string};
/** URL slug for a project page: the name before the first colon, e.g. "MLPARE-Com: …" → "mlpare-com". */
export function projectSlug(entry:Entry){return slugify(entry.title.split(':')[0]||entry.title);}
/** "4.6% | rise needed to break even" per line → [{value,label}]. */
export function projectStats(text=''){return text.split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(([v])=>v).map(([value,...rest])=>({value,label:rest.join(' | ')}));}
/** One item per line, with list markers removed. */
export function lines(text=''){return text.split('\n').map(l=>l.replace(/^\s*[-*•]\s*/,'').trim()).filter(Boolean);}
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

/** Site-wide settings edited in Studio → Site settings. Every field is optional; see siteDefaults. */
export type SiteSettings={
  title:string;description:string;
  workIntro:string;writingIntro:string;aboutIntro:string;
  labelMoreWork:string;labelHowIBuild:string;labelWriting:string;labelResearch:string;labelMoreAboutMe:string;labelSayHi:string;
  featuredCount:number;showResearch:boolean;
  defaultTheme:'dark'|'light';defaultAccent:string;
  footerLinks:string;
  interviewEnabled:boolean;interviewHint:string;interviewNotes:string;
};
export const siteDefaults:SiteSettings={
  title:'',description:'',
  workIntro:'Research systems and products I built end to end, and the ventures behind them.',
  writingIntro:'Articles, notes, stories and highlights from my research and engineering work.',
  aboutIntro:'',
  labelMoreWork:'More work',labelHowIBuild:'How I build',labelWriting:'Writing',labelResearch:'Research',labelMoreAboutMe:'More about me',labelSayHi:'Say hi',
  featuredCount:2,showResearch:true,
  defaultTheme:'dark',defaultAccent:'blue',
  footerLinks:'CSR | https://ngotgiants.buildscitech.com',
  interviewEnabled:true,interviewHint:'Interview me!',interviewNotes:'',
};
/** Settings with defaults filled in for anything left empty. */
export function siteSettings(c:Content):SiteSettings{const s=c.site||{};const out={...siteDefaults};for(const k of Object.keys(siteDefaults) as (keyof SiteSettings)[]){const v=s[k];if(v!==undefined&&v!==null&&!(typeof v==='string'&&v.trim()===''&&!['title','description','aboutIntro','interviewNotes','footerLinks'].includes(k)))(out as Record<string,unknown>)[k]=v;}return out;}
/** "Label | https://…" per line → [{label,url}]. */
export function footerLinks(text:string){return text.split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(([l,u])=>l&&u).map(([label,url])=>({label,url}));}

export type Content={site?:Partial<SiteSettings>;profile:{name:string;role:string;institution:string;bio:string;email:string;portrait:string;logo?:string;cvUrl:string;github:string;linkedin:string;googleScholar?:string;curius?:string;instagram?:string;headline?:string};interests:string[];education:Timeline[];experience:Timeline[];news:NewsEntry[];publications:Entry[];talks:Entry[];tutorials:Entry[];projects:Entry[];skills?:Entry[];startups?:Entry[];grants?:Entry[];achievements?:Entry[];posts?:Post[]};
export const seed:Content=starter as Content;

export function newsId(entry:NewsEntry,index:number){return entry.id||`news-${index+1}`;}

export function slugify(value:string){return value.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,96)||'untitled';}
export function readingMinutes(markdown:string){const words=markdown.replace(/```[\s\S]*?```/g,' ').replace(/[#>*_`~\-[\]()!]/g,' ').split(/\s+/).filter(Boolean).length;return Math.max(1,Math.round(words/230));}
/** Public, visible posts, newest first. */
export function livePosts(content:Content){return (content.posts||[]).filter(p=>p.status==='ready').sort((a,b)=>(b.date||'').localeCompare(a.date||''));}
export function formatPostDate(date:string,style:'long'|'short'='long'){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return date;const d=new Date(date+'T00:00:00Z');return d.toLocaleDateString('en-US',{timeZone:'UTC',month:style==='long'?'long':'short',day:'numeric',year:'numeric'});}
