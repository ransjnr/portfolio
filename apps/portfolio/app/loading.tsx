// Shown instantly while a page's content loads from Convex.
export default function Loading(){
  return <div className="wrap skeleton" role="status" aria-label="Loading">
    <div className="sk sk-title"/><div className="sk sk-title short"/>
    <div className="sk sk-line"/><div className="sk sk-line"/><div className="sk sk-line short"/>
    <div className="sk sk-card"/>
  </div>;
}
