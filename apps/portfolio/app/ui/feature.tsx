import Link from 'next/link';
import {projectSlug,type Entry} from '@portfolio/content';
import {ProjectVisual} from './window';
import {asset,initials,splitTitle} from './helpers';

/** Large project card: name with icon, tagline, and the project visual; description below. */
export function Feature({entry}:{entry:Entry}){
  const {name,tagline}=splitTitle(entry.title);
  return <article className="feature">
    <div className="feature-card">
      <div className="feature-copy">
        <div className="feature-name"><span className="app-icon" aria-hidden="true">{entry.icon?<img src={asset(entry.icon)} alt=""/>:initials(name).slice(0,1)}</span>{name}</div>
        <h3 className="feature-title">{tagline}</h3>
      </div>
      <div className="feature-visual"><ProjectVisual entry={entry}/></div>
      <Link className="card-link" href={`/work/${projectSlug(entry)}`} aria-label={`${name}: read the case study`}/>
    </div>
    {entry.description&&<p className="feature-desc">{entry.description}</p>}
  </article>;
}
