'use client';
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type KeyboardEvent as ReactKeyboardEvent} from 'react';
import {ArrowLeft,ArrowUpRight,Bold,Code,Columns2,Copy,Eye,Heading2,Heading3,Image as ImageIcon,Italic,Link2,List,ListOrdered,Minus,PenLine,Plus,Quote,Search,Sparkles,Star,Trash2,Video,X,Newspaper,BookOpen,Feather,Zap} from 'lucide-react';
import {Button,Input,Markdown} from '@portfolio/ui';
import {formatPostDate,postTypeLabels,postTypes,readingMinutes,slugify,type Post,type PostType} from '@portfolio/content';
import MediaLibrary,{MediaField,Modal} from './media-library';

const portfolioUrl=process.env.NEXT_PUBLIC_PORTFOLIO_URL||'http://localhost:3000';
const typeInfo:Record<PostType,{icon:typeof PenLine;hint:string;tone:string}>={
  article:{icon:Newspaper,hint:'In-depth research and technical writing',tone:'#3355ff'},
  blog:{icon:Feather,hint:'Notes, opinions and updates',tone:'#0a9b72'},
  story:{icon:BookOpen,hint:'Narrative pieces and field stories',tone:'#f0522d'},
  highlight:{icon:Zap,hint:'Short milestones, awards and wins',tone:'#9b4dff'},
};
const toneStyle=(type:PostType)=>({'--tone':typeInfo[type].tone}) as CSSProperties;
const today=()=>new Date().toISOString().slice(0,10);

export function normalizePost(p:Partial<Post>&{id:string}):Post{return {id:p.id,type:postTypes.includes(p.type as PostType)?p.type as PostType:'article',title:p.title||'Untitled',excerpt:p.excerpt||'',body:p.body||'',cover:p.cover||'',coverCaption:p.coverCaption||'',author:p.author||'',date:p.date||'',tags:Array.isArray(p.tags)?p.tags:[],featured:!!p.featured,status:p.status==='ready'?'ready':'draft'};}
function uniqueSlug(base:string,posts:Post[],self?:string){let slug=base,n=2;while(posts.some(p=>p.id===slug&&p.id!==self))slug=`${base}-${n++}`;return slug;}

export default function PostsEditor({posts,onChange,author}:{posts:Post[];onChange:(posts:Post[])=>void;author:string}){
  const [editing,setEditing]=useState<string|null>(null);
  const [filter,setFilter]=useState<PostType|'all'>('all');
  const [query,setQuery]=useState('');
  const current=posts.find(p=>p.id===editing);
  useEffect(()=>{if(editing&&!current)setEditing(null)},[editing,current]);

  function create(type:PostType){const title=`Untitled ${postTypeLabels[type].one.toLowerCase()}`;const id=uniqueSlug(slugify(title),posts);const post=normalizePost({id,type,title,author,date:today()});onChange([post,...posts]);setEditing(id);window.scrollTo({top:0});}
  function update(id:string,patch:Partial<Post>){onChange(posts.map(p=>p.id===id?{...p,...patch}:p));if(patch.id&&patch.id!==id)setEditing(patch.id);}
  function remove(id:string){const p=posts.find(p=>p.id===id);if(p&&confirm(`Delete “${p.title}” from your draft? This takes effect when you save.`)){onChange(posts.filter(p=>p.id!==id));setEditing(null);}}
  function duplicate(id:string){const p=posts.find(p=>p.id===id);if(!p)return;const copy={...p,id:uniqueSlug(p.id+'-copy',posts),title:p.title+' (copy)',status:'draft' as const,featured:false};onChange([copy,...posts]);}

  if(current)return <PostEditor post={current} posts={posts} onChange={patch=>update(current.id,patch)} onBack={()=>setEditing(null)} onDelete={()=>remove(current.id)}/>;

  const q=query.trim().toLowerCase();
  const shown=posts.filter(p=>(filter==='all'||p.type===filter)&&(!q||(p.title+' '+p.excerpt+' '+p.tags.join(' ')).toLowerCase().includes(q))).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  return <div className="pe">
    <section className="pe-compose">
      <div className="pe-compose-head"><div><div className="studio-label">START WRITING</div><h2>What’s the story today?</h2></div><Sparkles size={22}/></div>
      <div className="pe-compose-grid">{postTypes.map(t=>{const Icon=typeInfo[t].icon;return <button key={t} className="pe-compose-card" style={toneStyle(t)} onClick={()=>create(t)}><span className="pe-compose-icon"><Icon size={18}/></span><strong>New {postTypeLabels[t].one.toLowerCase()}</strong><small>{typeInfo[t].hint}</small><Plus size={15} className="pe-compose-plus"/></button>})}</div>
    </section>
    <section className="panel pe-list">
      <div className="pe-list-head">
        <div className="pe-filters" role="tablist">{(['all',...postTypes] as const).map(t=><button key={t} role="tab" aria-selected={filter===t} onClick={()=>setFilter(t)}>{t==='all'?'All':postTypeLabels[t].many}<span>{t==='all'?posts.length:posts.filter(p=>p.type===t).length}</span></button>)}</div>
        <label className="pe-search"><Search size={15}/><input aria-label="Search posts" placeholder="Search posts" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      </div>
      {shown.length===0?<div className="empty"><PenLine size={30}/><h3>{posts.length?'No posts match.':'A blank page, full of possibility.'}</h3><p>{posts.length?'Try another filter or search.':'Pick a format above to write your first piece.'}</p></div>:
      <ul className="pe-rows">{shown.map(p=><li key={p.id}>
        <button className="pe-row" onClick={()=>setEditing(p.id)}>
          <span className="pe-thumb" style={toneStyle(p.type)}>{p.cover?<img src={p.cover} alt=""/>:(()=>{const Icon=typeInfo[p.type].icon;return <Icon size={20}/>})()}</span>
          <span className="pe-row-main">
            <span className="pe-row-meta"><span className="pe-type" style={toneStyle(p.type)}>{postTypeLabels[p.type].one}</span>{p.featured&&<span className="pe-featured"><Star size={11}/> Featured</span>}</span>
            <strong>{p.title}</strong>
            <small>{p.excerpt||'No summary yet'}</small>
          </span>
          <span className="pe-row-side"><span className={'pe-status '+p.status}>{p.status==='ready'?'Ready':'Draft'}</span><small>{p.date?formatPostDate(p.date,'short'):'No date'} · {readingMinutes(p.body)} min</small></span>
        </button>
        <div className="pe-row-actions"><Button variant="ghost" size="icon" aria-label={'Duplicate '+p.title} title="Duplicate" onClick={()=>duplicate(p.id)}><Copy size={15}/></Button><Button variant="ghost" size="icon" aria-label={'Delete '+p.title} title="Delete" onClick={()=>remove(p.id)}><Trash2 size={15}/></Button></div>
      </li>)}</ul>}
    </section>
  </div>;
}

type Mode='write'|'split'|'preview';
function PostEditor({post,posts,onChange,onBack,onDelete}:{post:Post;posts:Post[];onChange:(patch:Partial<Post>)=>void;onBack:()=>void;onDelete:()=>void}){
  const [mode,setMode]=useState<Mode>('write');
  const [picker,setPicker]=useState(false);
  const [slug,setSlug]=useState(post.id);
  const [slugTouched,setSlugTouched]=useState(post.id!==slugify(post.title));
  const [tagDraft,setTagDraft]=useState('');
  const body=useRef<HTMLTextAreaElement>(null);
  const words=useMemo(()=>post.body.split(/\s+/).filter(Boolean).length,[post.body]);
  const slugTaken=posts.some(p=>p.id===slug&&p.id!==post.id);
  const slugValid=/^[a-z0-9][a-z0-9-]{0,119}$/.test(slug);

  // Commit the slug once it is valid and unique, so the list/editor key stays stable while typing.
  useEffect(()=>{if(slug!==post.id&&slugValid&&!slugTaken){const t=setTimeout(()=>onChange({id:slug}),400);return()=>clearTimeout(t);}},[slug]);// eslint-disable-line react-hooks/exhaustive-deps
  function setTitle(title:string){const patch:Partial<Post>={title};onChange(patch);if(!slugTouched){const next=uniqueSlug(slugify(title),posts,post.id);setSlug(next);}}

  function edit(fn:(value:string,start:number,end:number)=>{value:string;start:number;end:number}){const el=body.current;if(!el)return;const r=fn(post.body,el.selectionStart,el.selectionEnd);onChange({body:r.value});requestAnimationFrame(()=>{el.focus();el.setSelectionRange(r.start,r.end);});}
  const wrap=(before:string,after=before,placeholder='text')=>edit((v,s,e)=>{const sel=v.slice(s,e)||placeholder;return {value:v.slice(0,s)+before+sel+after+v.slice(e),start:s+before.length,end:s+before.length+sel.length};});
  const line=(prefix:string|((i:number)=>string))=>edit((v,s,e)=>{const ls=v.lastIndexOf('\n',s-1)+1;const le=v.indexOf('\n',e);const end=le<0?v.length:le;const block=v.slice(ls,end).split('\n').map((l,i)=>(typeof prefix==='string'?prefix:prefix(i))+l.replace(/^(#{1,4}\s|>>?\s?|[-*]\s|\d+\.\s)/,'')).join('\n');return {value:v.slice(0,ls)+block+v.slice(end),start:ls+block.length,end:ls+block.length};});
  const insert=(text:string)=>edit((v,s,e)=>{const pre=s>0&&v[s-1]!=='\n'?'\n\n':'';const after=v[e]&&v[e]!=='\n'?'\n\n':'\n';const t=pre+text+after;return {value:v.slice(0,s)+t+v.slice(e),start:s+t.length,end:s+t.length};});
  const link=()=>{const url=prompt('Link URL (https://…)');if(url)wrap('[',`](${url.trim()})`,'link text');};
  const video=()=>{const url=prompt('YouTube URL');if(url)insert(`@[youtube](${url.trim()})`);};
  function onKey(e:ReactKeyboardEvent<HTMLTextAreaElement>){if(!(e.metaKey||e.ctrlKey))return;const k=e.key.toLowerCase();if(k==='b'){e.preventDefault();wrap('**')}else if(k==='i'){e.preventDefault();wrap('*')}else if(k==='k'){e.preventDefault();link()}}
  function addTags(raw:string){const next=raw.split(',').map(t=>t.trim().replace(/^#/,'')).filter(Boolean);if(next.length)onChange({tags:[...new Set([...post.tags,...next])].slice(0,20)});setTagDraft('');}

  const tools:[string,typeof Bold,()=>void][]=[['Heading',Heading2,()=>line('## ')],['Subheading',Heading3,()=>line('### ')],['Bold (⌘B)',Bold,()=>wrap('**')],['Italic (⌘I)',Italic,()=>wrap('*')],['Link (⌘K)',Link2,link],['Quote',Quote,()=>line('> ')],['Pull quote',Sparkles,()=>line('>> ')],['Bulleted list',List,()=>line('- ')],['Numbered list',ListOrdered,()=>line(i=>`${i+1}. `)],['Code',Code,()=>wrap('`')],['Divider',Minus,()=>insert('---')],['Image',ImageIcon,()=>setPicker(true)],['YouTube video',Video,video]];
  const liveUrl=`${portfolioUrl}/articles/${post.id}`;

  return <div className="pe pe-editor">
    <div className="pe-topbar">
      <button className="pe-back" onClick={onBack}><ArrowLeft size={16}/> All posts</button>
      <div className="pe-modes" role="tablist" aria-label="Editor view">{([['write','Write',PenLine],['split','Split',Columns2],['preview','Preview',Eye]] as const).map(([m,label,Icon])=><button key={m} role="tab" aria-selected={mode===m} onClick={()=>setMode(m)}><Icon size={14}/>{label}</button>)}</div>
      <div className="pe-topbar-end"><span className="pe-counter">{words.toLocaleString()} words · {readingMinutes(post.body)} min read</span><Button variant="ghost" size="icon" title="Delete post" aria-label="Delete post" onClick={onDelete}><Trash2 size={16}/></Button></div>
    </div>

    <div className={'pe-layout'}>
      <div className={'pe-canvas pe-'+mode}>
        {mode!=='preview'&&<div className="pe-write">
          <span className="pe-type-eyebrow" style={toneStyle(post.type)}><i/>{postTypeLabels[post.type].one}</span>
          <AutoTextarea className="pe-title" aria-label="Title" placeholder="Give it a headline" value={post.title} onChange={setTitle}/>
          <AutoTextarea className="pe-excerpt" aria-label="Summary" placeholder="Write a one or two sentence summary. It appears under the headline and on cards." value={post.excerpt} onChange={excerpt=>onChange({excerpt})}/>
          <div className="pe-toolbar" role="toolbar" aria-label="Formatting">{tools.map(([label,Icon,run],i)=><button key={label} type="button" title={label} aria-label={label} onMouseDown={e=>e.preventDefault()} onClick={run} className={[1,4,9,10].includes(i)?'pe-tool-sep':''}><Icon size={16}/></button>)}</div>
          <AutoTextarea ref={body} className="pe-body" aria-label="Body" placeholder={'Start writing…\n\nUse ## for section headings, **bold**, *italic*, > for quotes, >> for a pull quote, - for lists.'} value={post.body} onChange={value=>onChange({body:value})} onKeyDown={onKey} minRows={18}/>
        </div>}
        {mode!=='write'&&<div className="pe-preview" aria-label="Preview">
          <div className="pe-preview-inner">
            <span className="pe-type-eyebrow" style={toneStyle(post.type)}><i/>{postTypeLabels[post.type].one}</span>
            <h1>{post.title}</h1>
            {post.excerpt&&<p className="pe-preview-dek">{post.excerpt}</p>}
            <p className="pe-preview-meta">{post.author||'Author'} · {post.date?formatPostDate(post.date):'No date'} · {readingMinutes(post.body)} min read</p>
            {post.cover&&<figure className="pe-preview-cover"><img src={post.cover} alt=""/>{post.coverCaption&&<figcaption>{post.coverCaption}</figcaption>}</figure>}
            {post.body.trim()?<Markdown source={post.body} className="pe-prose"/>:<p className="pe-preview-empty">Your story will appear here as you write.</p>}
          </div>
        </div>}
      </div>

      <aside className="pe-settings">
        <section className="pe-card">
          <h3>Status</h3>
          <div className="pe-status-toggle" role="radiogroup" aria-label="Status">
            <button role="radio" aria-checked={post.status==='draft'} onClick={()=>onChange({status:'draft'})}><span/>Draft<small>Hidden from the site</small></button>
            <button role="radio" aria-checked={post.status==='ready'} onClick={()=>onChange({status:'ready'})}><span/>Ready<small>Goes live on publish</small></button>
          </div>
          <p className="pe-note">{post.status==='ready'?<>Use <strong>Publish changes</strong> at the top to put it live.</>:<>Drafts stay private even when you publish other changes.</>}</p>
          {post.status==='ready'&&<a className="pe-live-link" href={liveUrl} target="_blank" rel="noreferrer">View on site <ArrowUpRight size={13}/></a>}
          <label className="pe-switch"><input type="checkbox" checked={post.featured} onChange={e=>onChange({featured:e.target.checked})}/><span aria-hidden="true"/><div><strong>Feature this post</strong><small>Shown as the lead story on the journal.</small></div></label>
        </section>

        <section className="pe-card">
          <h3>Format</h3>
          <div className="pe-type-grid">{postTypes.map(t=>{const Icon=typeInfo[t].icon;return <button key={t} style={toneStyle(t)} aria-pressed={post.type===t} onClick={()=>onChange({type:t})}><Icon size={15}/>{postTypeLabels[t].one}</button>})}</div>
        </section>

        <section className="pe-card">
          <h3>Details</h3>
          <label>Publish date<Input type="date" value={post.date} onChange={e=>onChange({date:e.target.value})}/></label>
          <label>Author<Input value={post.author} placeholder="Your name" onChange={e=>onChange({author:e.target.value})}/></label>
          <label>URL slug
            <div className="pe-slug"><span>/articles/</span><input value={slug} aria-invalid={!slugValid||slugTaken} onChange={e=>{setSlugTouched(true);setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,'-'))}} onBlur={()=>{if(!slugValid||slugTaken)setSlug(post.id)}}/></div>
            {(!slugValid||slugTaken)?<small className="pe-error">{slugTaken?'Another post already uses this URL.':'Use lowercase letters, numbers and dashes.'}</small>:<small>Changing the slug after publishing changes the link.</small>}
          </label>
          <div className="pe-field"><span className="field-label">Tags</span>
            <div className="pe-tags">{post.tags.map(t=><span key={t}>#{t}<button aria-label={'Remove tag '+t} onClick={()=>onChange({tags:post.tags.filter(x=>x!==t)})}><X size={12}/></button></span>)}
              <input aria-label="Add tag" placeholder={post.tags.length?'Add…':'medical-ai, research…'} value={tagDraft} onChange={e=>{if(e.target.value.includes(','))addTags(e.target.value);else setTagDraft(e.target.value)}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addTags(tagDraft)}else if(e.key==='Backspace'&&!tagDraft&&post.tags.length)onChange({tags:post.tags.slice(0,-1)})}} onBlur={()=>tagDraft&&addTags(tagDraft)}/>
            </div>
          </div>
        </section>

        <section className="pe-card">
          <h3>Cover image</h3>
          <MediaField name="Cover image" value={post.cover} onChange={cover=>onChange({cover})} imagesOnly/>
          <label>Caption / credit<Input value={post.coverCaption} placeholder="Optional" onChange={e=>onChange({coverCaption:e.target.value})}/></label>
          {!post.cover&&<p className="pe-note">No cover? The journal generates artwork in this format’s colour.</p>}
        </section>

        <details className="pe-card pe-guide"><summary><h3>Formatting guide</h3></summary>
          <dl>{[['## Heading','Section heading (adds to contents)'],['### Subheading','Smaller heading'],['**bold**  *italic*','Emphasis'],['[text](https://…)','Link'],['> Quote\n> — Source','Block quote with credit'],['>> Big idea','Pull quote'],['- item  /  1. item','Lists'],['![alt](url "caption")','Image with caption'],['@[youtube](url)','Embedded video'],['---','Section break'],['```python','Code block']].map(([k,v])=><div key={k}><dt><code>{k}</code></dt><dd>{v}</dd></div>)}</dl>
        </details>
      </aside>
    </div>

    {picker&&<Modal title="Insert image" onClose={()=>setPicker(false)}><MediaLibrary imagesOnly onSelect={asset=>{setPicker(false);const alt=asset.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');insert(`![${alt}](${asset.url})`);}}/></Modal>}
  </div>;
}

type AutoProps={value:string;onChange:(value:string)=>void;className?:string;placeholder?:string;minRows?:number;onKeyDown?:(e:ReactKeyboardEvent<HTMLTextAreaElement>)=>void;'aria-label':string;ref?:React.Ref<HTMLTextAreaElement>};
function AutoTextarea({value,onChange,minRows=1,ref,...rest}:AutoProps){
  const inner=useRef<HTMLTextAreaElement|null>(null);
  const fit=()=>{const el=inner.current;if(!el)return;el.style.height='auto';el.style.height=el.scrollHeight+'px';};
  useLayoutEffect(fit,[value]);
  // Re-measure when the column width changes (e.g. switching to split view).
  useEffect(()=>{const el=inner.current;if(!el)return;let width=el.clientWidth;const observer=new ResizeObserver(()=>{if(el.clientWidth!==width){width=el.clientWidth;fit();}});observer.observe(el);return()=>observer.disconnect();},[]);// eslint-disable-line react-hooks/exhaustive-deps
  return <textarea {...rest} rows={minRows} value={value} onChange={e=>onChange(e.target.value)} ref={el=>{inner.current=el;if(typeof ref==='function')ref(el);else if(ref)(ref as React.RefObject<HTMLTextAreaElement|null>).current=el;}}/>;
}
