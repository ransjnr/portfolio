import * as React from 'react';

/*
 * A small Markdown renderer for articles. It builds React elements directly
 * (never injects HTML), so text written in the CMS cannot run script.
 *
 * Blocks: # ## ### headings, paragraphs, > quotes, >> pull quotes, - / 1. lists,
 * ``` fenced code, --- dividers, ![alt](src "caption") figures,
 * @[youtube](url) embeds. Inline: **bold**, *italic*, `code`, ~~strike~~, [links](url).
 */

export type Heading={id:string;text:string;level:2|3};

const safeHref=(url:string)=>/^(https?:|mailto:|\/(?!\/)|#)/i.test(url.trim())?url.trim():undefined;
const safeSrc=(url:string)=>/^(https?:\/\/|\/(?!\/))/i.test(url.trim())?url.trim():undefined;
export const headingId=(text:string)=>plain(text).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'section';
const plain=(text:string)=>text.replace(/\*\*|__|~~|`|\*|_/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1');

function youtubeId(url:string){const m=url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);return m?.[1];}

const inlinePattern=/(\*\*[^*]+?\*\*|__[^_]+?__|`[^`]+`|~~[^~]+?~~|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*?\*|_[^_\s][^_]*?_)/g;
export function Inline({text}:{text:string}):React.ReactElement{
  const parts=text.split(inlinePattern);
  return <>{parts.map((part,i)=>{
    if(!part)return null;
    if((part.startsWith('**')&&part.endsWith('**'))||(part.startsWith('__')&&part.endsWith('__')))return <strong key={i}><Inline text={part.slice(2,-2)}/></strong>;
    if(part.startsWith('~~')&&part.endsWith('~~'))return <del key={i}><Inline text={part.slice(2,-2)}/></del>;
    if(part.startsWith('`')&&part.endsWith('`')&&part.length>1)return <code key={i}>{part.slice(1,-1)}</code>;
    const link=part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if(link){const href=safeHref(link[2]);const external=href&&/^https?:/i.test(href);return href?<a key={i} href={href} {...(external?{target:'_blank',rel:'noreferrer'}:{})}><Inline text={link[1]}/></a>:<Inline key={i} text={link[1]}/>;}
    if((part.startsWith('*')&&part.endsWith('*'))||(part.startsWith('_')&&part.endsWith('_')))return <em key={i}><Inline text={part.slice(1,-1)}/></em>;
    return <React.Fragment key={i}>{part}</React.Fragment>;
  })}</>;
}

type Block=
  {kind:'h';level:2|3|4;text:string}|{kind:'p';text:string}|{kind:'quote';text:string;cite?:string}|{kind:'pull';text:string}|
  {kind:'ul'|'ol';items:string[]}|{kind:'code';lang:string;text:string}|{kind:'hr'}|{kind:'img';alt:string;src:string;caption:string}|{kind:'video';id:string};

export function parseMarkdown(source:string):Block[]{
  const lines=source.replace(/\r\n?/g,'\n').split('\n');const blocks:Block[]=[];let i=0;
  const isBlockStart=(l:string)=>/^(#{1,4}\s|>|```|\s*[-*+]\s|\s*\d+[.)]\s|---+\s*$|\*\*\*+\s*$|!\[|@\[)/.test(l);
  while(i<lines.length){
    const line=lines[i];
    if(!line.trim()){i++;continue;}
    const fence=line.match(/^```\s*([\w+-]*)/);
    if(fence){const body:string[]=[];i++;while(i<lines.length&&!lines[i].startsWith('```'))body.push(lines[i++]);i++;blocks.push({kind:'code',lang:fence[1],text:body.join('\n')});continue;}
    const h=line.match(/^(#{1,4})\s+(.*)$/);
    if(h){const n=h[1].length;blocks.push({kind:'h',level:(n<=2?2:n===3?3:4) as 2|3|4,text:h[2].trim()});i++;continue;}
    if(/^(---+|\*\*\*+)\s*$/.test(line)){blocks.push({kind:'hr'});i++;continue;}
    const img=line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if(img){const src=safeSrc(img[2]);if(src)blocks.push({kind:'img',alt:img[1],src,caption:img[3]||''});i++;continue;}
    const embed=line.trim().match(/^@\[(?:youtube|video)\]\(([^)\s]+)\)$/i);
    if(embed){const id=youtubeId(embed[1]);if(id)blocks.push({kind:'video',id});i++;continue;}
    if(line.startsWith('>>')){const body:string[]=[];while(i<lines.length&&lines[i].startsWith('>>'))body.push(lines[i++].replace(/^>>\s?/,''));blocks.push({kind:'pull',text:body.join(' ')});continue;}
    if(line.startsWith('>')){const body:string[]=[];while(i<lines.length&&lines[i].startsWith('>')&&!lines[i].startsWith('>>'))body.push(lines[i++].replace(/^>\s?/,''));const last=body[body.length-1]||'';const cite=last.match(/^(?:—|--)\s*(.+)$/);if(cite)body.pop();blocks.push({kind:'quote',text:body.join('\n'),cite:cite?.[1]});continue;}
    const ul=/^\s*[-*+]\s+/,ol=/^\s*\d+[.)]\s+/;
    if(ul.test(line)||ol.test(line)){const ordered=ol.test(line);const re=ordered?ol:ul;const items:string[]=[];while(i<lines.length&&(re.test(lines[i])||(lines[i].startsWith('  ')&&lines[i].trim()&&items.length))){if(re.test(lines[i]))items.push(lines[i].replace(re,''));else items[items.length-1]+=' '+lines[i].trim();i++;}blocks.push({kind:ordered?'ol':'ul',items});continue;}
    const para:string[]=[];while(i<lines.length&&lines[i].trim()&&!(para.length&&isBlockStart(lines[i])))para.push(lines[i++].trim());
    blocks.push({kind:'p',text:para.join(' ')});
  }
  return blocks;
}

export function headings(source:string):Heading[]{
  const seen=new Map<string,number>();
  return parseMarkdown(source).flatMap(b=>b.kind==='h'&&b.level<4?[{id:uniqueId(headingId(b.text),seen),text:plain(b.text),level:b.level as 2|3}]:[]);
}
function uniqueId(id:string,seen:Map<string,number>){const n=seen.get(id)||0;seen.set(id,n+1);return n?`${id}-${n+1}`:id;}

export function Markdown({source,className}:{source:string;className?:string}){
  const seen=new Map<string,number>();
  return <div className={className}>{parseMarkdown(source).map((b,i)=>{
    switch(b.kind){
      case 'h':{const id=uniqueId(headingId(b.text),seen);const Tag=(`h${b.level}`) as 'h2'|'h3'|'h4';return <Tag key={i} id={id}><Inline text={b.text}/></Tag>;}
      case 'p':return <p key={i}><Inline text={b.text}/></p>;
      case 'quote':return <blockquote key={i}>{b.text.split(/\n\s*\n/).map((t,j)=><p key={j}><Inline text={t.replace(/\n/g,' ')}/></p>)}{b.cite&&<cite>— <Inline text={b.cite}/></cite>}</blockquote>;
      case 'pull':return <aside key={i} className="md-pullquote"><p><Inline text={b.text}/></p></aside>;
      case 'ul':return <ul key={i}>{b.items.map((t,j)=><li key={j}><Inline text={t}/></li>)}</ul>;
      case 'ol':return <ol key={i}>{b.items.map((t,j)=><li key={j}><Inline text={t}/></li>)}</ol>;
      case 'code':return <pre key={i} data-lang={b.lang||undefined}><code>{b.text}</code></pre>;
      case 'hr':return <hr key={i}/>;
      case 'img':return <figure key={i}><img src={b.src} alt={b.alt} loading="lazy"/>{(b.caption||b.alt)&&<figcaption><Inline text={b.caption||b.alt}/></figcaption>}</figure>;
      case 'video':return <figure key={i} className="md-video"><iframe src={`https://www.youtube-nocookie.com/embed/${b.id}`} title="Embedded video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen/></figure>;
    }
  })}</div>;
}
