import Link from 'next/link';
import {getContent} from './get-content';
import {Page} from './ui/chrome';

export default async function NotFound(){
  const {content:c}=await getContent();
  return <Page content={c}>
    <section className="page-head wrap not-found">
      <p className="code">404</p>
      <h1>This page<span> wandered off.</span></h1>
      <p>The link may be old, or the page may have moved. Try one of these instead.</p>
      <div className="not-found-links"><Link className="say-hi" href="/">Go home</Link><Link className="u" href="/work">See work</Link><Link className="u" href="/articles">Read writing</Link></div>
    </section>
  </Page>;
}
