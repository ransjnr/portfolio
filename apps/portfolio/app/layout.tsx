import type {Metadata,Viewport} from 'next';
import '@portfolio/ui/styles.css';
import './site.css';
import Dock from './ui/dock';
import Interview from './ui/interview';
import {asset} from './asset';
import {Footer,Header} from './ui/chrome';
import {getContent} from './get-content';

export const metadata:Metadata={title:'Ransford Oppong',description:'Biomedical engineering, medical imaging, embedded AI, and software engineering.'};
export const viewport:Viewport={themeColor:[{media:'(prefers-color-scheme: dark)',color:'#1b1b1a'},{media:'(prefers-color-scheme: light)',color:'#f6f5f1'}]};

// Applies the saved theme and accent before first paint, so there is no flash.
const preferences=`try{var d=document.documentElement,t=localStorage.getItem('portfolio-theme'),a=localStorage.getItem('portfolio-accent');d.dataset.theme=t==='light'?'light':'dark';if(a)d.dataset.accent=a;}catch(e){}`;

// Header, footer and dock live here, so they stay in place while page content changes.
export default async function Layout({children}:{children:React.ReactNode}){
  const {content}=await getContent();
  return <html lang="en" data-theme="dark" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{__html:preferences}}/>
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
      <Interview name={content.profile.name} portrait={content.profile.portrait?asset(content.profile.portrait):undefined}/>
    </body>
  </html>;
}
