import { byCategory, categories } from '../data/projects';
import PlayLead from '../components/PlayLead';
import ProjectTable from '../components/ProjectTable';

export default function Play() {
  const items = byCategory('play');
  const lead = items.find((p) => p.pictures && p.url?.startsWith('/'));
  return (
    <div className="page">
      <div className="page-head">
        <h1>{categories.play.title}</h1>
        <span className="kicker">{items.length} things to open</span>
        <p>{categories.play.blurb}</p>
      </div>
      {lead && <PlayLead project={lead} />}
      <section
        className="panel"
        style={{ '--panel-accent': categories.play.color, marginTop: lead ? 24 : 0 } as React.CSSProperties}
      >
        <ProjectTable items={items.filter((p) => p !== lead)} />
      </section>
    </div>
  );
}
