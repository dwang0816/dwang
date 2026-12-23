import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './LateNightMeal.css';

/** In the order they are cited. Numbers in the text are positions in this list. */
const sources: { who: string; what: string; url: string }[] = [
  {
    who: 'Goo et al., Gastroenterology, 1987',
    what: '16 healthy men',
    url: 'https://pubmed.ncbi.nlm.nih.gov/3609660/',
  },
  {
    who: 'Gu et al., J Clin Endocrinol Metab, 2020',
    what: '20 healthy adults; fat burning measured in 17, over about 14 hours after dinner',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7337187/',
  },
  {
    who: 'Vujović et al., Cell Metabolism, 2022',
    what: '16 adults with overweight or obesity; same calories, every meal about 4 hours later',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10184753/',
  },
  {
    who: 'Chung et al., Int J Environ Res Public Health, 2020',
    what: 'survey of 793 university students; shows a link, not a cause',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7215804/',
  },
  {
    who: 'Loader et al., Arterioscler Thromb Vasc Biol, 2015',
    what: 'review of 39 studies; small vessels showed no clear change',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26112007/',
  },
  {
    who: 'Lamon et al., Physiological Reports, 2021',
    what: '13 young adults, one night with no sleep',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7785053/',
  },
  {
    who: 'Wyatt et al., Nature Metabolism, 2021',
    what: '1,070 adults, tested after breakfast rather than late dinners',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7610681/',
  },
  {
    who: 'Wehrens et al., Current Biology, 2017',
    what: '10 healthy young men',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5483233/',
  },
];

const Cite = ({ n }: { n: number }) => (
  <sup>
    <a href={`#source-${n}`} aria-label={`Source ${n}`}>
      {n}
    </a>
  </sup>
);

/** A clock face with the minute hand at twelve. */
function Clock({ hour, day }: { hour: number; day?: boolean }) {
  const a = (hour / 12) * 2 * Math.PI;
  const [face, hand] = day ? ['#10292c', '#e8f4f0'] : ['#e8f4f0', '#10292c'];
  return (
    <svg className="lnm-clock" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill={face} />
      <path
        d={`M60 60 L${60 + 26 * Math.sin(a)} ${60 - 26 * Math.cos(a)} M60 60 V22`}
        stroke={hand}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="60" cy="60" r="7" fill="#e0543a" />
    </svg>
  );
}

const Fridge = () => (
  <svg viewBox="370 20 690 620" aria-hidden="true">
    <path d="M640 548 L880 548 L960 640 L380 640 Z" fill="#7fb3a8" opacity="0.55" />
    <rect x="622" y="66" width="276" height="490" rx="22" fill="#0b1e21" />
    <rect x="640" y="84" width="240" height="454" rx="10" fill="#f3fbf2" />
    <rect x="640" y="84" width="240" height="26" rx="10" fill="#ffffff" />
    <rect x="640" y="218" width="240" height="8" fill="#a9cfc6" />
    <rect x="640" y="340" width="240" height="8" fill="#a9cfc6" />
    <rect x="640" y="448" width="240" height="90" fill="#cfe7df" />
    <rect x="736" y="466" width="48" height="8" rx="4" fill="#7fa89f" />
    <path d="M664 218 V150 L674 134 V118 H698 V134 L708 150 V218 Z" fill="#ffffff" stroke="#a9cfc6" strokeWidth="3" />
    <rect x="664" y="164" width="44" height="30" fill="#3f8fa0" />
    <rect x="674" y="112" width="24" height="12" rx="3" fill="#3f8fa0" />
    <rect x="730" y="166" width="58" height="52" rx="8" fill="#e0543a" />
    <rect x="726" y="154" width="66" height="16" rx="5" fill="#9f2f1b" />
    <path d="M806 218 C800 190 812 176 832 178 C856 176 866 192 860 218 Z" fill="#6fa35a" />
    <path d="M832 178 C832 166 838 160 846 158" fill="none" stroke="#3f6a33" strokeWidth="5" strokeLinecap="round" />
    <path d="M660 340 L762 340 L762 326 L672 284 Z" fill="#f0b45a" />
    <path d="M664 280 L770 324 L770 334 L660 290 Z" fill="#c9772d" />
    <circle cx="700" cy="311" r="9" fill="#d6452c" />
    <circle cx="733" cy="325" r="8" fill="#d6452c" />
    <path d="M792 292 H866 L858 340 H800 Z" fill="#ffffff" stroke="#a9cfc6" strokeWidth="3" />
    <path d="M788 280 H870 V293 H788 Z" fill="#3f8fa0" />
    <ellipse cx="760" cy="440" rx="104" ry="9" fill="#a9cfc6" />
    <path d="M676 436 C676 384 716 366 760 366 C804 366 844 384 844 436 Z" fill="#8a4b2a" />
    <path d="M676 436 C676 396 700 378 726 371 C708 392 704 414 706 436 Z" fill="#b3683d" />
    <path d="M690 398 C710 386 724 404 742 392 C760 380 776 402 796 390 C812 382 824 394 830 398 C820 376 792 366 760 366 C728 366 702 376 690 398 Z" fill="#fff3e2" />
    <path d="M898 72 L1018 34 V600 L898 552 Z" fill="#d9ece5" />
    <path d="M1018 34 L1036 40 V594 L1018 600 Z" fill="#0b1e21" />
    <path d="M912 214 L1004 204 V262 L912 262 Z" fill="#b4d6cd" />
    <path d="M912 372 L1004 376 V438 L912 426 Z" fill="#b4d6cd" />
    <path d="M926 212 V168 H950 V210 Z" fill="#e0543a" />
    <path d="M962 208 V156 H990 V205 Z" fill="#f0b45a" />
    <path d="M930 372 V318 H962 V373 Z" fill="#3f8fa0" />
  </svg>
);

function Step(p: { hour: number; when: string; title: string; day?: boolean; children: ReactNode }) {
  return (
    <li className={p.day ? 'lnm-step is-day' : 'lnm-step'}>
      <Clock hour={p.hour} day={p.day} />
      <div>
        <div className="lnm-when">{p.when}</div>
        <h2>{p.title}</h2>
        {p.children}
      </div>
    </li>
  );
}

function Stat(p: { big: string; label: string; early: [string, number]; late: [string, number] }) {
  return (
    <div>
      <div className="lnm-big">{p.big}</div>
      <strong>{p.label}</strong>
      <div className="lnm-bar" style={{ width: `${p.early[1]}%` }}>
        6 PM: {p.early[0]}
      </div>
      <div className="lnm-bar is-late" style={{ width: `${p.late[1]}%` }}>
        10 PM: {p.late[0]}
      </div>
    </div>
  );
}

export default function LateNightMeal() {
  return (
    <div className="page">
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Gabarito:wght@800&family=Figtree:wght@400;600;700&display=swap"
      />
      <Link to="/writing" className="lnm-back">
        ← All writing
      </Link>

      <article className="lnm">
        <header className="lnm-hero">
          <div className="lnm-hero-text">
            <h1>
              The late&#8209;night meal loop
            </h1>
            <p>What eating right before bed can do to your metabolism, and why it repeats</p>
          </div>
          <Fridge />
        </header>

        <ol className="lnm-loop">
          <Step hour={10} when="10 PM, tonight" title="You eat close to bedtime">
            <p>
              Solid food takes about 54% longer to leave your stomach at 8 PM than at 8 AM.
              <Cite n={1} />
            </p>
          </Step>
          <Step hour={3} when="Overnight" title="Blood sugar up, fat burn down">
            <p>
              Same-size dinner, at 10 PM instead of 6 PM:
              <Cite n={2} />
            </p>
            <div className="lnm-stats">
              <Stat big="+18%" label="peak blood sugar, mg/dL" early={['127', 84.5]} late={['150', 100]} />
              <Stat big="−12%" label="dinner fat burned" early={['84.5%', 100]} late={['74.5%', 88]} />
            </div>
          </Step>
          <Step hour={1} when="The next day" title="You’re hungrier and burn less" day>
            <p>
              On a late eating schedule, the odds of feeling hungry doubled and daytime calorie burn fell
              about 5%.
              <Cite n={3} />
            </p>
          </Step>
          <Step hour={10} when="10 PM, again" title="Hunger and habit call you back">
            <p>The craving can become a habit. You eat late again, and the loop restarts.</p>
          </Step>
          <li aria-hidden="true" role="presentation">
            <svg className="lnm-tip" viewBox="0 0 24 34">
              <path d="M24 0 V34 L0 17 Z" />
            </svg>
          </li>
        </ol>

        <section className="lnm-fork">
          <h2>Each lap can harm you in two ways</h2>
          <svg className="lnm-branch" viewBox="0 0 952 96" aria-hidden="true">
            <path
              d="M476 12 V44 M222 74 V64 Q222 44 242 44 H710 Q730 44 730 64 V74"
              fill="none"
              stroke="#ff8468"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path d="M200 70 H244 L222 96 Z M708 70 H752 L730 96 Z" fill="#ff8468" />
          </svg>

          <div className="lnm-paths">
            <div className="lnm-path">
              <div className="lnm-card">
                <div className="lnm-when">Path 1: your sleep</div>
                <h3>Does the meal disrupt it?</h3>
              </div>
              <div className="lnm-card">
                <p>
                  <strong>Not always.</strong> In one lab study, sleep stayed normal.
                  <Cite n={2} />
                </p>
                <p>
                  <strong>But it can.</strong> Students who ate within 3 hours of bed had 43% higher odds of
                  waking at night.
                  <Cite n={4} />
                </p>
                <span className="lnm-if">If it does</span>
              </div>
              <div className="lnm-card">
                <p>
                  <strong>Muscle repair can drop.</strong> After one full night without sleep:
                  <Cite n={6} />
                </p>
                <div>
                  <div className="lnm-big">−18%</div>
                  <strong>muscle building</strong>
                </div>
                <div>
                  <div className="lnm-big">+21%</div>
                  <strong>cortisol, a stress hormone</strong>
                </div>
                <p className="lnm-note">That’s an extreme case. One restless night likely does less.</p>
              </div>
              <div className="lnm-card">
                <p>
                  <strong>Recovery may slow.</strong> You could start the next day behind.
                </p>
              </div>
            </div>

            <div className="lnm-path is-light">
              <div className="lnm-card">
                <div className="lnm-when">Path 2: your blood sugar</div>
                <h3>What does the spike do?</h3>
              </div>
              <div className="lnm-card">
                <p>
                  <strong>Your arteries flex less.</strong> While sugar is high, large arteries don’t widen as
                  well.
                  <Cite n={5} />
                </p>
                <div className="lnm-arteries">
                  <span>
                    <svg width="48" height="48" viewBox="0 0 72 72" aria-hidden="true">
                      <circle cx="36" cy="36" r="30" fill="#c43c20" stroke="#8fb9b0" strokeWidth="10" />
                    </svg>
                    Usual
                  </span>
                  <span>
                    <svg width="48" height="48" viewBox="0 0 72 72" aria-hidden="true">
                      <circle cx="36" cy="36" r="22" fill="#c43c20" stroke="#8fb9b0" strokeWidth="14" />
                    </svg>
                    High sugar
                  </span>
                </div>
              </div>
              <div className="lnm-card">
                <p>
                  <strong>Then sugar can dip.</strong> Some people fall below their starting level 2 to 3 hours
                  after eating.
                  <Cite n={7} />
                </p>
                <svg
                  className="lnm-curve"
                  viewBox="0 0 384 200"
                  role="img"
                  aria-label="Sketch: blood sugar rises to a spike, then dips below its starting level"
                >
                  <path d="M0 128 H384" stroke="#4d7a78" strokeWidth="3" strokeDasharray="8 8" />
                  <path
                    d="M5 128 C50 128 60 20 112 20 C170 20 180 178 246 178 C296 178 306 128 379 128"
                    fill="none"
                    stroke="#c43c20"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <g fill="#10292c" fontSize="24" fontWeight="700">
                    <text x="172" y="42">Spike</text>
                    <text x="318" y="186">Dip</text>
                    <text x="250" y="112" fontSize="22" fontWeight="400">
                      Start level
                    </text>
                  </g>
                </svg>
              </div>
              <div className="lnm-card">
                <p>
                  <strong>Hunger returns sooner.</strong> After test breakfasts, the biggest dippers ate again
                  about 24 minutes earlier.
                  <Cite n={7} />
                </p>
              </div>
            </div>
          </div>

          <svg className="lnm-branch" viewBox="0 0 952 92" aria-hidden="true">
            <path
              d="M222 16 V24 Q222 44 242 44 H710 Q730 44 730 24 V16 M476 44 V96"
              fill="none"
              stroke="#ff8468"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>
        </section>

        <section className="lnm-worst">
          <h2>Worst case: it becomes your routine</h2>
          <div>
            <p>
              <strong>Your body clocks drift apart.</strong> Meals 5 hours later pushed back blood sugar and
              fat-tissue rhythms, but not the brain’s main clock.
              <Cite n={8} />
            </p>
            <p>
              <strong>Risk may rise.</strong> Over years, this could add up to weight gain and blood sugar
              problems.
            </p>
          </div>
        </section>

        <footer className="lnm-sources">
          <p>
            Most of these studies were small and short, and some show links, not causes. The full loop is
            plausible, not proven. Not medical advice.
          </p>
          <h2>Sources</h2>
          <ol>
            {sources.map((s, i) => (
              <li key={s.url} id={`source-${i + 1}`}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.who}
                </a>{' '}
                ({s.what})
              </li>
            ))}
          </ol>
        </footer>
      </article>
    </div>
  );
}
