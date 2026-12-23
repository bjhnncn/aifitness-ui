import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getDietPlan } from '../api/bff';
import type { DietPlan, DietPlanCode } from '../api/types';
import bharathImg from '../assets/images/download (1).png';
import heroImg from '../assets/images/1.jpg';
import ContactForm from '../components/ContactForm';
import DietPlanModal from '../components/DietPlanModal';
import Reveal from '../components/Reveal';
import { useToast } from '../components/Toast';
import { useCountUp, useInView } from '../hooks/useInView';

const PROCESS_ITEMS = [
  { icon: 'fa-chart-line', title: 'Animated visual training', text: 'Follow clear exercise animations for every muscle group.' },
  { icon: 'fa-fire-alt', title: 'Work hard on it', text: 'Pick a plan that matches your level and keep your streak alive.' },
  { icon: 'fa-user-edit', title: 'Virtual techniques', text: 'Get live pose feedback from your webcam while you train.' },
  { icon: 'fa-gem', title: 'Achieve your destiny', text: 'Fuel your progress with a diet plan built for your goal.' },
];

const DIET_PLANS: { label: string; code: DietPlanCode; icon: string; blurb: string }[] = [
  { label: 'Beginner', code: 'beginner-diet', icon: 'fa-seedling', blurb: 'Simple, balanced meals to build a healthy habit.' },
  { label: 'Intermediate', code: 'intermediate-diet', icon: 'fa-fire', blurb: 'More protein and structure for steady progress.' },
  { label: 'Professional', code: 'professional-diet', icon: 'fa-trophy', blurb: 'Precision fuelling for serious training blocks.' },
];

const PRICING_PLANS = [
  { name: 'Diamond', tier: 'diamond', to: '/exercises/diamond', icon: 'fa-gem', parts: ['Chest', 'Back', 'Legs', 'Arms', 'Shoulder', 'Cardio', 'Neck', 'Waist'] },
  { name: 'Gold', tier: 'gold', to: '/exercises/gold', icon: 'fa-crown', featured: true, parts: ['Chest', 'Back', 'Legs', 'Arms', 'Shoulder'] },
  { name: 'Silver', tier: 'silver', to: '/exercises/silver', icon: 'fa-medal', parts: ['Chest', 'Back', 'Legs'] },
];

const SOCIAL_LINKS = [
  { icon: 'fa-linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/bharath-l-75068a240/' },
  { icon: 'fa-github', label: 'GitHub', href: 'https://github.com/bjhnncn' },
  { icon: 'fa-instagram', label: 'Instagram', href: 'https://www.instagram.com/bharathgowda.l/' },
];

function Stat({ value, suffix = '', label, start }: { value: number; suffix?: string; label: string; start: boolean }) {
  const shown = useCountUp(value, start);
  return (
    <div className="hero-stat">
      <strong>
        {shown}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { notify } = useToast();
  const [openPlan, setOpenPlan] = useState<DietPlan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<DietPlanCode | null>(null);
  const { ref: statsRef, inView: statsInView } = useInView<HTMLDivElement>();

  // Scroll to the section named in the URL hash (e.g. /home#plans).
  useEffect(() => {
    const id = hash.replace('#', '') || 'top';
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  async function openDietPlan(code: DietPlanCode) {
    setLoadingPlan(code);
    try {
      setOpenPlan(await getDietPlan(code));
    } catch (err) {
      console.error('Error loading diet plan:', err);
      notify('Could not load the diet plan. Please try again later.', 'error');
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <main className="home">
      <section id="top" className="hero" style={{ backgroundImage: `url(${heroImg})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-glow g1"></div>
        <div className="hero-glow g2"></div>
        <div className="hero-content">
          <span className="eyebrow">
            <i className="fas fa-bolt"></i> AI-powered training
          </span>
          <h1>
            Train smarter with <span className="gradient-text">AI&nbsp;Fitness</span>
          </h1>
          <p className="hero-sub">“AI Fitness: Where Tech Meets Fitness”</p>
          <div className="hero-actions">
            <button className="btn" onClick={() => navigate('/home#plans')}>
              <i className="fas fa-rocket"></i> Try it out
            </button>
            <button className="btn btn-ghost" onClick={() => navigate('/virtual')}>
              <i className="fas fa-video"></i> Virtual trainer
            </button>
          </div>
          <div className="hero-stats" ref={statsRef}>
            <Stat value={3} label="Training plans" start={statsInView} />
            <Stat value={10} label="Body parts" start={statsInView} />
            <div className="hero-stat">
              <strong>Live</strong>
              <span>Pose detection</span>
            </div>
          </div>
        </div>
        <a href="#process" className="scroll-hint" aria-label="Scroll down">
          <i className="fas fa-chevron-down"></i>
        </a>
      </section>

      <section id="process" className="section">
        <Reveal className="section-head">
          <span className="eyebrow">How it works</span>
          <h2>
            Our <span className="gradient-text">process</span>
          </h2>
        </Reveal>
        <div className="grid grid-4">
          {PROCESS_ITEMS.map((item, i) => (
            <Reveal key={item.title} delay={i * 100} className="card process-card">
              <div className="icon-bubble">
                <i className={`fas ${item.icon}`}></i>
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="diet" className="section alt">
        <Reveal className="section-head">
          <span className="eyebrow">Nutrition</span>
          <h2>
            Diet <span className="gradient-text">plans</span>
          </h2>
        </Reveal>
        <div className="grid grid-3">
          {DIET_PLANS.map((plan, i) => (
            <Reveal key={plan.code} delay={i * 120} className="card diet-card">
              <div className="icon-bubble warm">
                <i className={`fas ${plan.icon}`}></i>
              </div>
              <h3>{plan.label}</h3>
              <p>{plan.blurb}</p>
              <button className="btn btn-ghost" onClick={() => openDietPlan(plan.code)} disabled={loadingPlan !== null}>
                {loadingPlan === plan.code ? <span className="spinner"></span> : <i className="fas fa-eye"></i>}
                View diet plan
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="plans" className="section">
        <Reveal className="section-head">
          <span className="eyebrow">Plans</span>
          <h2>
            Go with the <span className="gradient-text">right one</span>
          </h2>
        </Reveal>
        <div className="grid grid-3 pricing">
          {PRICING_PLANS.map((plan, i) => (
            <Reveal key={plan.name} delay={i * 120} className={`card plan plan-${plan.tier} ${plan.featured ? 'featured' : ''}`}>
              {plan.featured && <span className="ribbon">Most popular</span>}
              <div className="plan-icon">
                <i className={`fas ${plan.icon}`}></i>
              </div>
              <h3>{plan.name}</h3>
              <ul>
                {plan.parts.map((part) => (
                  <li key={part}>
                    <i className="fas fa-check-circle"></i> {part}
                  </li>
                ))}
              </ul>
              <button className="btn btn-block" onClick={() => navigate(plan.to)}>
                Try now <i className="fas fa-arrow-right"></i>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="team" className="section alt">
        <Reveal className="section-head">
          <span className="eyebrow">Behind the app</span>
          <h2>
            Meet the <span className="gradient-text">developer</span>
          </h2>
        </Reveal>
        <Reveal className="dev-card glass">
          <div className="dev-photo">
            <img src={bharathImg} alt="Bharath L" />
          </div>
          <div className="dev-info">
            <h3>Bharath L</h3>
            <p>Passionate web developer creating user-friendly interfaces.</p>
            <div className="socials">
              {SOCIAL_LINKS.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer" aria-label={link.label}>
                  <i className={`fab ${link.icon}`}></i>
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <section id="contact" className="section">
        <Reveal className="section-head">
          <span className="eyebrow">Get in touch</span>
          <h2>
            Contact <span className="gradient-text">us</span>
          </h2>
          <p className="section-sub">General inquiries, suggestions, or comments, let us know!</p>
        </Reveal>
        <Reveal className="contact-card glass">
          <ContactForm />
          <div className="contact-side">
            <p>We'd love to hear from you.</p>
            <div className="socials">
              <a href="https://www.facebook.com/Bharthgowda.L" target="_blank" rel="noreferrer" aria-label="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="https://www.instagram.com/bharathgowda.l" target="_blank" rel="noreferrer" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="footer">
        <p>&copy; 2024 AiFitnessApp. All rights reserved.</p>
      </footer>

      {openPlan && <DietPlanModal plan={openPlan} onClose={() => setOpenPlan(null)} />}
    </main>
  );
}
