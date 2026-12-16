import type {Metadata,Viewport} from 'next';
import '@portfolio/ui/styles.css';
import './site.css';
import Dock from './ui/dock';
import {Footer,Header} from './ui/chrome';
import {getContent} from './get-content';
import {siteSettings} from '@portfolio/content';

export async function generateMetadata():Promise<Metadata>{const {content}=await getContent();const s=siteSettings(content);return {title:s.title||content.profile.name,description:s.description||content.profile.bio};}
export const viewport:Viewport={themeColor:[{media:'(prefers-color-scheme: dark)',color:'#1b1b1a'},{media:'(prefers-color-scheme: light)',color:'#f6f5f1'}]};

// Applies the saved (or Studio default) theme and accent before first paint, so there is no flash.
const preferences=(theme:string,accent:string)=>`try{var d=document.documentElement,t=localStorage.getItem('portfolio-theme'),a=localStorage.getItem('portfolio-accent');d.dataset.theme=(t||${JSON.stringify(theme)})==='light'?'light':'dark';d.dataset.accent=a||${JSON.stringify(accent)};}catch(e){}`;

// Header, footer and dock live here, so they stay in place while page content changes.
export default async function Layout({children}:{children:React.ReactNode}){
  const {content}=await getContent();const s=siteSettings(content);
  return <html lang="en" data-theme={s.defaultTheme} data-accent={s.defaultAccent} suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{__html:preferences(s.defaultTheme,s.defaultAccent)}}/>
      <link rel="preconnect" href="https://api.fontshare.com"/>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
      <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"/>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Ms+Madi&family=JetBrains+Mono:wght@500&display=swap"/>
    </head>
    <body>
      <a className="skip-link" href="#content">Skip to content</a>
      <Header content={content}/>
      {children}
      <Footer content={content}/>
      <Dock/>
    </body>
  </html>;
}
