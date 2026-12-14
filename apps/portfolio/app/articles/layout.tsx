import './articles.css';
const fonts='https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&family=Inter+Tight:wght@500;600;700&family=JetBrains+Mono:wght@500&display=swap';
export default function ArticlesLayout({children}:{children:React.ReactNode}){return <>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
  <link rel="stylesheet" href={fonts} precedence="default"/>
  {children}
</>}
