import { Link } from 'react-router-dom';
import './About.css';

const skills = [
  'React',
  'TypeScript',
  'Next.js',
  'Node.js',
  'Python',
  'Ruby on Rails',
  'PostgreSQL',
  'Supabase',
  'Stripe',
  'SendGrid',
  'Vercel',
  'AWS',
  'Azure Data Factory',
  'ServiceNow',
  'Datadog',
  'WordPress',
  'UI and UX',
];

const certs = [
  { title: 'ServiceNow Certified System Administrator', issuer: 'ServiceNow' },
  { title: 'Certified Scrum Master', issuer: 'Scrum Alliance' },
];

export default function About() {
  return (
    <div className="page">
      <div className="page-head">
        <h1>About</h1>
      </div>

      <div className="about-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Dennis Wang</h2>
            <span className="kicker">software engineer</span>
          </div>
          <div className="about-body prose">
            <p>
              I’m a software engineer in New York City. I build websites and automations, mostly for
              small businesses, nonprofits and town governments, many of them back in Indiana.
            </p>
            <p>
              The websites are small, fast and readable, from a one-page site to a store with
              checkout. The automations take over the repeat work: pulling prices and stock on a
              timer, writing the weekly recap, posting an alert when something changes.
            </p>
            <p>
              I build tools for myself too: tracking mahjong games, watching trading-card drops and
              prices, keeping a family tree, keeping track of packages.
            </p>
            <p>
              For fun I make small games and <Link to="/worlds">3D worlds</Link>. One is a purple
              beach from a dream I had at ten.
            </p>
            <p>
              I write about creativity and about the things I build.{' '}
              <a
                href="https://www.notion.so/Creating-Without-a-Cause-What-The-Beginner-s-Guide-Teaches-Us-About-Escaping-Creative-Paralysis-214d1d71cfeb8024adc0c4e293cd8ad8"
                target="_blank"
                rel="noopener noreferrer"
              >
                Creating Without a Cause
              </a>{' '}
              is the one to start with.
            </p>
            <p>
              Reach me at <a href="mailto:dwang0816@gmail.com">dwang0816@gmail.com</a> or on{' '}
              <a href="https://www.linkedin.com/in/denniswang4/" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              .
            </p>
          </div>
        </section>

        <div className="about-side">
          <section className="panel">
            <div className="panel-head">
              <h2>Works with</h2>
            </div>
            <ul className="about-skills">
              {skills.map((s) => (
                <li key={s} className="tag">
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Certifications</h2>
            </div>
            <ul className="about-certs">
              {certs.map((c) => (
                <li key={c.title}>
                  <span>{c.title}</span>
                  <span className="mono about-cert-issuer">{c.issuer}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
