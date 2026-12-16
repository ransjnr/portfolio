import '@portfolio/ui/styles.css';import './styles.css';
export const metadata={title:'Studio',description:'Edit your portfolio'};
// Applies the saved Studio theme before first paint (dark by default, like the site).
const theme=`try{var t=localStorage.getItem('studio-theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){}`;
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" data-theme="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:theme}}/><link rel="preconnect" href="https://api.fontshare.com"/><link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Ms+Madi&family=JetBrains+Mono:wght@500&display=swap"/></head><body>{children}</body></html>}
