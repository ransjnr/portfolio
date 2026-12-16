'use client';
import {MapPin} from 'lucide-react';
import {Input,Textarea} from '@portfolio/ui';
import {MediaField} from './media-library';

/**
 * How Studio presents each kind of content: which fields matter on the current site,
 * what they're called, where they appear, and how they're grouped. Fields not listed
 * here are kept in the data but not shown, so nothing is lost.
 */
export type Kind='text'|'long'|'body'|'image'|'file'|'url'|'email';
export type FieldDef={key:string;label:string;hint?:string;kind?:Kind;placeholder?:string};
export type Group={title:string;hint?:string;fields:FieldDef[]};
export type SectionInfo={appears:string[];intro:string;item:string;groups:Group[]};

const links=(main:string,mainHint?:string):Group=>({title:'Link',fields:[{key:'url',label:main,kind:'file',hint:mainHint}]});

export const model:Record<string,SectionInfo>={
  projects:{appears:['Home › Featured cards','Home › More work','Work page','Case-study page'],item:'project',
    intro:'Each project is a card on Home and Work and has its own case-study page. The first projects in this list are featured on Home; reorder with “Move up”.',
    groups:[
      {title:'Card',hint:'The large rounded card on Home and Work.',fields:[
        {key:'title',label:'Name: tagline',kind:'long',hint:'The part before the colon is the name; the rest is the big tagline. e.g. “HALO-nnUAP: Automated, Hardware-Aware Medical Image Segmentation”.'},
        {key:'description',label:'Summary',kind:'long',hint:'Below the card, and the opening paragraph of the case study.'},
        {key:'icon',label:'App icon',kind:'image',hint:'Square logo beside the name. Leave empty for a coloured letter tile.'},
        {key:'image',label:'Screenshot',kind:'image',hint:'Shown in the card and at the top of the case study. Leave empty for the generated tech-stack window.'}]},
      {title:'Case-study page',hint:'Everything below the screenshot on /work/<project>. Empty fields are left out.',fields:[
        {key:'category',label:'Category',placeholder:'e.g. Medical AI research'},
        {key:'client',label:'For',placeholder:'e.g. Lab-STICC, IMT Atlantique — or “My own project”'},
        {key:'contribution',label:'What I did',kind:'long',hint:'One per line. The first two also appear in the meta row under the title.'},
        {key:'stats',label:'Key stats',kind:'long',hint:'One per line as value | label, e.g. 26.5% | lower inference latency than nnU-Net'},
        {key:'body',label:'Write-up',kind:'body',hint:'Markdown: ## The brief, ## What it does, - **bold** bullets, ![alt](image link).'}]},
      {title:'Details',fields:[
        {key:'venue',label:'Tech stack',kind:'long',hint:'Comma-separated. Shown as “Built with” and in the generated window.'},
        {key:'year',label:'Year',placeholder:'e.g. 2026'}]},
      {title:'Links',hint:'Buttons on the case-study page.',fields:[
        {key:'url',label:'Live site or project link',kind:'url'},
        {key:'linkLabel',label:'Button text',placeholder:'Defaults to “Visit <site>”'},
        {key:'secondaryUrl',label:'Source code link',kind:'url'},
        {key:'secondaryLabel',label:'Source button text',placeholder:'Defaults to “Source”'}]},
    ]},
  startups:{appears:['Work › More work','Home › More work'],item:'venture',intro:'Companies and ventures you founded or built. Listed as “Venture” rows with a hover preview.',
    groups:[{title:'Venture',fields:[
      {key:'title',label:'Name'},
      {key:'year',label:'Years',placeholder:'e.g. March 2023 - Present',hint:'Shown as 2023–now.'},
      {key:'description',label:'What it is and your role',kind:'long',hint:'Shown in the hover preview.'},
      {key:'venue',label:'Location or context',placeholder:'e.g. Accra, Ghana'}]},links('Website')]},
  publications:{appears:['Home › Research','Work › More work'],item:'publication',intro:'Papers and preprints. The latest appear in Home › Research; all are listed in Work › More work.',
    groups:[{title:'Publication',fields:[
      {key:'title',label:'Title',kind:'long'},
      {key:'description',label:'Authors and citation',kind:'long',placeholder:'e.g. Oppong, R., Adjei, G. S. iN4iN 2025, Leipzig. Oral presentation.'},
      {key:'venue',label:'Venue or journal',placeholder:'Optional'},
      {key:'year',label:'Year'}]},links('Paper (upload a PDF or paste a link)')]},
  talks:{appears:['Work › More work'],item:'talk',intro:'Talks and presentations, listed as “Talk” rows. Talks that repeat a publication are shown once.',
    groups:[{title:'Talk',fields:[
      {key:'title',label:'Title',kind:'long'},
      {key:'description',label:'Event and format',placeholder:'e.g. KONVENS, Hamburg · Poster presentation'},
      {key:'year',label:'Year'}]},links('Slides, video or paper')]},
  tutorials:{appears:['Work › More work'],item:'piece',intro:'Writing published elsewhere (preprints, guest posts, tutorials), listed as “Article” rows. For posts on your own site use Articles & stories.',
    groups:[{title:'Piece',fields:[
      {key:'title',label:'Title',kind:'long'},
      {key:'description',label:'Where it’s published',placeholder:'e.g. Preprint · October 2026'},
      {key:'year',label:'Year'}]},links('Link')]},
  achievements:{appears:['About › Recognition & funding','Voice agent'],item:'achievement',intro:'Awards, milestones and traction.',
    groups:[{title:'Achievement',fields:[
      {key:'title',label:'Title',kind:'long'},
      {key:'description',label:'Details',kind:'long'},
      {key:'venue',label:'Type',placeholder:'e.g. Project challenge award'},
      {key:'year',label:'Year'}]},links('Link (optional)')]},
  grants:{appears:['About › Recognition & funding','Voice agent'],item:'grant',intro:'Grants and funding you received.',
    groups:[{title:'Grant',fields:[
      {key:'title',label:'Title',kind:'long',placeholder:'e.g. Somax iQ-T1 — $8,000 pre-seed grant'},
      {key:'description',label:'Details',kind:'long'},
      {key:'venue',label:'Type',placeholder:'e.g. Pre-seed funding'},
      {key:'year',label:'Years'}]},links('Link (optional)')]},
  skills:{appears:['Home › How I build'],item:'area',intro:'Each area is one row in “How I build”: the area on the left, your tools on the right.',
    groups:[{title:'Row',fields:[
      {key:'title',label:'Area',placeholder:'e.g. Computer Vision & Medical AI'},
      {key:'description',label:'Tools and techniques',kind:'long'}]}]},
  news:{appears:['About › News','News page'],item:'update',intro:'Short updates. Each is a line in About › News and opens its own page.',
    groups:[
      {title:'Update',fields:[
        {key:'title',label:'Headline',kind:'long',hint:'The line shown in About › News.'},
        {key:'date',label:'Date',placeholder:'e.g. October 2026'},
        {key:'summary',label:'Page title',kind:'long',hint:'Optional. A longer title for the update’s own page.'},
        {key:'content',label:'Full story',kind:'body',hint:'Paragraphs separated by a blank line.'},
        {key:'image',label:'Cover image',kind:'image'}]},
      {title:'Links',fields:[
        {key:'url',label:'Link',kind:'url'},{key:'linkLabel',label:'Link text',placeholder:'Read more'},
        {key:'attachment',label:'Attachment',kind:'file'},{key:'attachmentLabel',label:'Attachment text',placeholder:'Download attachment'}]}]},
  experience:{appears:['About › Experience','Voice agent'],item:'role',intro:'Roles, newest first. The first five show on About; the rest are behind “Show all”.',
    groups:[{title:'Role',fields:[
      {key:'title',label:'Role'},{key:'organization',label:'Organization'},
      {key:'date',label:'Dates',placeholder:'e.g. September 2026 - Present'},
      {key:'description',label:'What you did',kind:'long'}]}]},
  education:{appears:['About › Education','Voice agent'],item:'degree',intro:'Degrees and programmes.',
    groups:[{title:'Degree',fields:[
      {key:'title',label:'Degree'},{key:'organization',label:'Institution'},
      {key:'date',label:'Dates'},{key:'description',label:'Details',kind:'long'}]}]},
  profile:{appears:['Header','Home intro','About page','Footer','Article bylines','Voice agent'],item:'profile',intro:'Who you are and how people reach you.',
    groups:[
      {title:'Identity',fields:[
        {key:'name',label:'Full name',hint:'Shown as your handwritten signature and in page titles.'},
        {key:'role',label:'Job title',hint:'Used in the default headline and the About intro.'},
        {key:'institution',label:'Institution'},
        {key:'portrait',label:'Portrait',kind:'image',hint:'Used in article bylines.'}]},
      {title:'Contact & links',hint:'“Say hi” emails you. Links appear in the footer icons and About › Elsewhere; empty ones are hidden.',fields:[
        {key:'email',label:'Email',kind:'email'},
        {key:'cvUrl',label:'CV',kind:'file'},
        {key:'github',label:'GitHub',kind:'url'},{key:'linkedin',label:'LinkedIn',kind:'url'},
        {key:'googleScholar',label:'Google Scholar',kind:'url'},{key:'curius',label:'Curius',kind:'url'},
        {key:'instagram',label:'Instagram',kind:'url'}]},
    ]},
};

/** The headline and intro, edited on the Home page screen. */
export const homeIntro:Group={title:'Hero',hint:'The top of the home page.',fields:[
  {key:'headline',label:'Headline',kind:'long',hint:'Two lines: the first in white, the second in your accent colour. Leave empty for “I’m <first name>, / <job title>.”',placeholder:'I build AI that runs\nwhere medicine happens.'},
  {key:'bio',label:'Intro',kind:'long',hint:'Below the headline, and the “Hello” section on About. Project and venture names become links automatically.'}]};

export function AppearsOn({places}:{places:string[]}){
  return <p className="appears"><MapPin size={13} aria-hidden="true"/><span>Appears on</span>{places.map(p=><span key={p} className="chip">{p}</span>)}</p>;
}

export function FieldInput({def,value,onChange}:{def:FieldDef;value:string;onChange:(v:string)=>void}){
  const kind=def.kind||'text';const hint=def.hint&&<small>{def.hint}</small>;
  if(kind==='image'||kind==='file')return <div className="wide field-block"><span className="field-label">{def.label}</span><MediaField name={def.label} value={value} onChange={onChange} imagesOnly={kind==='image'}/>{hint}</div>;
  if(kind==='long'||kind==='body')return <label className="wide">{def.label}<Textarea value={value} placeholder={def.placeholder} rows={kind==='body'?14:3} onChange={e=>onChange(e.target.value)}/>{hint}</label>;
  return <label>{def.label}<Input value={value} type={kind==='url'?'url':kind==='email'?'email':'text'} placeholder={def.placeholder||(kind==='url'?'https://…':undefined)} onChange={e=>onChange(e.target.value)}/>{hint}</label>;
}

/** A form made of titled field groups. */
export function GroupedFields({groups,value,onChange}:{groups:Group[];value:Record<string,unknown>;onChange:(key:string,v:string)=>void}){
  return <>{groups.map(g=><fieldset className="field-group" key={g.title}>
    {g.title&&<legend>{g.title}</legend>}{g.hint&&<p className="group-hint">{g.hint}</p>}
    <div className="fields">{g.fields.map(f=><FieldInput key={f.key} def={f} value={String(value[f.key]??'')} onChange={v=>onChange(f.key,v)}/>)}</div>
  </fieldset>)}</>;
}
