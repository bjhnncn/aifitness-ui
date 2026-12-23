import type { ReactNode } from 'react';

interface Props {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const FEATURES = [
  { icon: 'fa-video', text: 'Live AI pose detection' },
  { icon: 'fa-dumbbell', text: 'Guided exercise animations' },
  { icon: 'fa-utensils', text: 'Diet plans for every level' },
];

// Shared split layout for the login and sign-up pages.
export default function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <span className="orb o1"></span>
        <span className="orb o2"></span>
        <span className="orb o3"></span>
      </div>

      <main className="auth page-enter">
        <section className="auth-brand">
          <div className="auth-logo">
            <span className="logo-mark">
              <i className="fas fa-bolt"></i>
            </span>
            AI&nbsp;Fitness
          </div>
          <h2 className="auth-tagline">
            Where <span className="gradient-text">tech</span> meets <span className="gradient-text">fitness</span>.
          </h2>
          <svg className="heartbeat" viewBox="0 0 400 80" fill="none" aria-hidden="true">
            <path
              d="M0 40 H120 L140 12 L168 68 L190 28 L204 40 H400"
              stroke="url(#hb)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="hb" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7c5cff" />
                <stop offset="1" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
          </svg>
          <ul className="auth-features">
            {FEATURES.map((f, i) => (
              <li key={f.text} style={{ animationDelay: `${300 + i * 150}ms` }}>
                <i className={`fas ${f.icon}`}></i>
                {f.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="auth-card glass">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </section>
      </main>
    </>
  );
}
