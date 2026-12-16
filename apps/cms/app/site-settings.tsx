'use client';
import type {CSSProperties} from 'react';
import {Input,Textarea} from '@portfolio/ui';
import {siteDefaults,type SiteSettings} from '@portfolio/content';

const accents=[['ocean','Ocean','#1d6fa0'],['blue','Blue','#3346e0'],['violet','Violet','#6a3fd2'],['rose','Rose','#b8325f'],['orange','Orange','#c0401c'],['purple','Purple','#8e2f9a'],['amber','Amber','#86620f'],['green','Green','#2c7a47'],['teal','Teal','#0f6e6e'],['ink','Ink','#1b1b1a']] as const;
type Site=Partial<SiteSettings>;

/** Studio → Site settings: page text, labels, home layout, defaults, footer and the voice agent. */
export type SettingsGroup='browser'|'intros'|'about'|'labels'|'home'|'appearance'|'footer'|'interview';
export default function SiteSettingsEditor({value,onChange,only}:{value:Site;onChange:(next:Site)=>void;only?:SettingsGroup[]}){
  const show=(g:SettingsGroup)=>!only||only.includes(g);
  const set=<K extends keyof SiteSettings>(key:K,v:SiteSettings[K])=>onChange({...value,[key]:v});
  const text=(key:keyof SiteSettings,label:string,hint?:string,long=false)=><label className={long?'wide':''}>{label}
    {long?<Textarea rows={3} value={String(value[key]??'')} placeholder={String(siteDefaults[key]||'')} onChange={e=>set(key,e.target.value as never)}/>
      :<Input value={String(value[key]??'')} placeholder={String(siteDefaults[key]||'')} onChange={e=>set(key,e.target.value as never)}/>}
    {hint&&<small>{hint}</small>}</label>;
  const toggle=(key:'showResearch'|'interviewEnabled',label:string,hint:string)=><label className="pe-switch"><input type="checkbox" checked={value[key]??siteDefaults[key]} onChange={e=>set(key,e.target.checked)}/><span aria-hidden="true"/><div><strong>{label}</strong><small>{hint}</small></div></label>;
  const accent=value.defaultAccent||siteDefaults.defaultAccent;const theme=value.defaultTheme||siteDefaults.defaultTheme;
  return <div className="site-settings">
    {show('browser')&&<section className="panel editor"><div className="panel-title"><h2>Browser &amp; search</h2><span>Shown in tabs and search results</span></div>
      <div className="fields">{text('title','Site title','Leave empty to use your name.')}{text('description','Site description','Leave empty to use your bio.',true)}</div></section>}

    {show('intros')&&<section className="panel editor"><div className="panel-title"><h2>Page intros</h2><span>The line under the Work and Writing headings</span></div>
      <div className="fields">{text('workIntro','Work page',undefined,true)}{text('writingIntro','Writing page',undefined,true)}</div></section>}
    {show('about')&&<section className="panel editor"><div className="panel-title"><h2>About intro</h2><span>The line under the About heading</span></div>
      <div className="fields">{text('aboutIntro','Intro line','Leave empty for “I’m a <job title> at <institution>.”',true)}</div></section>}

    {show('labels')&&<section className="panel editor"><div className="panel-title"><h2>Labels</h2><span>Section headings and links on the home page</span></div>
      <div className="fields">{text('labelMoreWork','“More work” heading')}{text('labelHowIBuild','“How I build” heading')}{text('labelWriting','“Writing” heading')}{text('labelResearch','“Research” heading')}{text('labelMoreAboutMe','“More about me” link')}{text('labelSayHi','“Say hi” button')}</div></section>}

    {show('home')&&<section className="panel editor"><div className="panel-title"><h2>Home sections</h2><span>What appears and how much</span></div>
      <div className="fields">
        <label>Featured project cards<select className="ui-input" value={value.featuredCount??siteDefaults.featuredCount} onChange={e=>set('featuredCount',Number(e.target.value))}>{[0,1,2,3,4,5,6].map(n=><option key={n} value={n}>{n===0?'None':n}</option>)}</select><small>The first projects in your Projects list. Reorder there with “Move up”.</small></label>
        <div className="wide">{toggle('showResearch','Show the Research list','Your latest publications below “How I build”.')}</div>
      </div></section>}

    {show('appearance')&&<section className="panel editor"><div className="panel-title"><h2>Appearance</h2><span>What first-time visitors see; they can still switch</span></div>
      <div className="fields">
        <div className="wide"><span className="field-label">Default theme</span><div className="pe-status-toggle" role="radiogroup" aria-label="Default theme" style={{marginTop:9,maxWidth:360}}>
          {(['dark','light'] as const).map(t=><button key={t} type="button" role="radio" aria-checked={theme===t} onClick={()=>set('defaultTheme',t)}><span/>{t==='dark'?'Dark':'Light'}<small>{t==='dark'?'Warm near-black':'Soft off-white'}</small></button>)}
        </div></div>
        <div className="wide"><span className="field-label">Default accent colour</span><div className="accent-swatches" role="radiogroup" aria-label="Default accent colour">
          {accents.map(([id,label,color])=><button key={id} type="button" role="radio" aria-checked={accent===id} title={label} aria-label={label} style={{'--sw':color} as CSSProperties} onClick={()=>set('defaultAccent',id)}/>)}
        </div></div>
      </div></section>}

    {show('footer')&&<section className="panel editor"><div className="panel-title"><h2>Footer links</h2><span>Shown next to Work, Writing and About</span></div>
      <label className="wide">One link per line, as Label | URL<Textarea rows={4} value={value.footerLinks??siteDefaults.footerLinks} onChange={e=>set('footerLinks',e.target.value)}/><small>For example: CSR | https://ngotgiants.buildscitech.com</small></label></section>}

    {show('interview')&&<section className="panel editor"><div className="panel-title"><h2>Interview me (voice agent)</h2><span>The microphone beside “Say hi”</span></div>
      <div className="fields">
        <div className="wide">{toggle('interviewEnabled','Show the voice agent','Visitors ask questions out loud and hear answers based on your published content.')}</div>
        {text('interviewHint','Hint shown to new visitors')}
        <label className="wide">Notes for the agent<Textarea rows={6} value={value.interviewNotes??''} onChange={e=>set('interviewNotes',e.target.value)} placeholder={'Things the agent should know that aren’t on the site, e.g.\nOpen to PhD positions and ML research roles from September 2027.\nHappy to discuss collaborations on medical imaging.'}/><small>Private to the agent: it can mention these when relevant. Don’t include anything you wouldn’t say to a visitor.</small></label>
      </div></section>}
  </div>;
}
