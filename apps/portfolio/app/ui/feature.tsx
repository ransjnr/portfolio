import type {Entry} from '@portfolio/content';
import {ProjectVisual} from './window';
import {initials,splitTitle} from './helpers';

/** Large project card: name with icon, tagline, and the project visual; description below. */
export function Feature({entry}:{entry:Entry}){
  const {name,tagline}=splitTitle(entry.title);
  return <article className="feature">
    <div className="feature-card">
      <div className="feature-copy">
        <div className="feature-name"><span className="app-icon" aria-hidden="true">{initials(name).slice(0,1)}</span>{name}</div>
        <h3 className="feature-title">{tagline}</h3>
      </div>
      <div className="feature-visual"><ProjectVisual entry={entry}/></div>
      {entry.url&&<a className="card-link" href={entry.url} target="_blank" rel="noreferrer" aria-label={`${name} — visit project`}/>}
    </div>
    {entry.description&&<p className="feature-desc">{entry.description}</p>}
  </article>;
}
