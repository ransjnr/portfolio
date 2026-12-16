import Link from 'next/link';
import type {Content} from '@portfolio/content';
import {socials} from './helpers';
import {SocialIcon} from './icons';
import VoiceMic from './interview';
import {footerLinks,siteSettings} from '@portfolio/content';

export function Header({content:c}:{content:Content}){
  const s=siteSettings(c);
  return <header className="site-header wrap">
    <Link href="/" className="signature" aria-label={`${c.profile.name}, home`}>{c.profile.name}</Link>
    <div className="header-actions">
      {s.interviewEnabled&&<VoiceMic name={c.profile.name} hint={s.interviewHint}/>}
      {c.profile.email?<a className="say-hi" href={'mailto:'+c.profile.email}>{s.labelSayHi}</a>:c.profile.linkedin?<a className="say-hi" href={c.profile.linkedin} target="_blank" rel="noreferrer">{s.labelSayHi}</a>:null}
    </div>
  </header>;
}

export function Footer({content:c}:{content:Content}){
  return <footer className="site-footer wrap">
    <nav aria-label="Footer"><span>© {new Date().getFullYear()} {c.profile.name}</span><Link href="/work">Work</Link><Link href="/articles">Writing</Link><Link href="/about">About</Link>{footerLinks(siteSettings(c).footerLinks).map(l=><a key={l.label+l.url} href={l.url} {...(/^https?:/.test(l.url)?{target:"_blank",rel:"noreferrer"}:{})}>{l.label}</a>)}</nav>
    <div className="socials">{socials(c,{rss:true}).map(s=><a key={s.label} href={s.url} aria-label={s.label} title={s.label} {...(s.url.startsWith('mailto:')?{}:{target:'_blank',rel:'noreferrer'})}><SocialIcon icon={s.icon}/></a>)}</div>
  </footer>;
}

/** Main content area of a page. Header and footer are rendered once by the root layout. */
export function Page({children}:{content?:Content;children:React.ReactNode}){
  return <main id="content">{children}</main>;
}
