import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { User } from '../auth/AuthContext';
import ProfileMenu from './ProfileMenu';

const SECTIONS = [
  { id: 'top', label: 'Home' },
  { id: 'process', label: 'Process' },
  { id: 'diet', label: 'Diet plans' },
  { id: 'plans', label: 'Plans' },
  { id: 'team', label: 'Developer' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ user }: { user: User }) {
  const { pathname } = useLocation();
  const onHome = pathname === '/home';
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('top');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  // Highlight the section that is currently in view on the home page.
  useEffect(() => {
    if (!onHome) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [onHome]);

  return (
    <header className={`navbar ${scrolled || !onHome ? 'solid' : ''}`}>
      <Link to="/home#top" className="nav-brand">
        <span className="logo-mark small">
          <i className="fas fa-bolt"></i>
        </span>
        AI&nbsp;Fitness
      </Link>

      <button
        type="button"
        className="nav-burger"
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
      </button>

      <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {SECTIONS.map(({ id, label }) => (
          <Link key={id} to={`/home#${id}`} className={onHome && active === id ? 'active' : ''}>
            {label}
          </Link>
        ))}
        <Link to="/virtual" className={`nav-cta ${pathname === '/virtual' ? 'active' : ''}`}>
          <i className="fas fa-video"></i> Virtual
        </Link>
      </nav>

      <ProfileMenu user={user} />
    </header>
  );
}
