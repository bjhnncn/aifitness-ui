import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBodyParts, getExercises } from '../api/bff';
import { GraphQLError } from '../api/client';
import type { Exercise, PlanTier } from '../api/types';

export type PlanName = 'diamond' | 'gold' | 'silver';

const PLAN_TIERS: Record<PlanName, PlanTier> = {
  diamond: 'DIAMOND',
  gold: 'GOLD',
  silver: 'SILVER',
};

const PLAN_ICONS: Record<PlanName, string> = {
  diamond: 'fa-gem',
  gold: 'fa-crown',
  silver: 'fa-medal',
};

function exerciseErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof GraphQLError) {
    if (err.code === 'UPSTREAM_RATE_LIMITED') {
      return 'The exercise service is rate limited right now. Please try again in a few minutes.';
    }
    if (err.code === 'UPSTREAM_UNAUTHORIZED') {
      return 'Exercise service is not configured.';
    }
  }
  return fallback;
}

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

export default function ExercisesPage({ plan }: { plan: PlanName }) {
  const navigate = useNavigate();
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [partsLoading, setPartsLoading] = useState(true);
  const [selected, setSelected] = useState('');
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [zoomed, setZoomed] = useState<Exercise | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setExercises(null);
    setError('');
    setPartsLoading(true);
    getBodyParts(PLAN_TIERS[plan])
      .then((parts) => {
        if (cancelled) return;
        setBodyParts(parts);
        setSelected(parts[0] ?? '');
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setError(exerciseErrorMessage(err, 'Could not load body parts. Please try again later.'));
        }
      })
      .finally(() => !cancelled && setPartsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [plan]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoomed(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  async function fetchExercises() {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      setExercises(await getExercises(selected));
    } catch (err) {
      console.error(err);
      setError(exerciseErrorMessage(err, 'Could not load exercises. Please try again later.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={`exercises tier-${plan}`}>
      <div className="ex-bg" aria-hidden="true"></div>

      <header className="ex-header">
        <Link to="/home#plans" className="back-link">
          <i className="fas fa-arrow-left"></i> All plans
        </Link>
        <span className="tier-badge">
          <i className={`fas ${PLAN_ICONS[plan]}`}></i> {plan} plan
        </span>
        <h1>
          Exercise <span className="gradient-text">library</span>
        </h1>
        <p>Pick a body part and watch the exercises come to life.</p>
      </header>

      <section className="ex-controls glass">
        <div className="chip-row" role="radiogroup" aria-label="Body part">
          {partsLoading &&
            Array.from({ length: 6 }, (_, i) => <span className="chip skeleton" key={i}></span>)}
          {bodyParts.map((part) => (
            <button
              key={part}
              type="button"
              role="radio"
              aria-checked={selected === part}
              className={`chip ${selected === part ? 'selected' : ''}`}
              onClick={() => setSelected(part)}
            >
              {titleCase(part)}
            </button>
          ))}
        </div>
        <div className="ex-actions">
          <button className="btn" onClick={fetchExercises} disabled={loading || !selected}>
            {loading ? <span className="spinner"></span> : <i className="fas fa-search"></i>}
            {loading ? 'Loading…' : 'Fetch exercise data'}
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/virtual')}>
            <i className="fas fa-video"></i> Try our virtual trainer
          </button>
        </div>
        {error && (
          <p className="ex-error" role="alert">
            <i className="fas fa-exclamation-triangle"></i> {error}
          </p>
        )}
      </section>

      <section className="ex-results">
        {loading && (
          <div className="ex-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <div className="ex-card skeleton-card" key={i}>
                <div className="skeleton img"></div>
                <div className="skeleton line"></div>
              </div>
            ))}
          </div>
        )}

        {!loading && exercises === null && !error && (
          <div className="ex-empty">
            <i className="fas fa-dumbbell"></i>
            <p>Choose a body part, then fetch the exercises.</p>
          </div>
        )}

        {!loading && exercises !== null && exercises.length === 0 && (
          <div className="ex-empty">
            <i className="fas fa-search"></i>
            <p>No exercises found for this body part.</p>
          </div>
        )}

        {!loading && exercises && exercises.length > 0 && (
          <div className="ex-grid">
            {exercises.map((exercise, i) => {
              const image = exercise.gifDataUrl ?? exercise.gifUrl;
              return (
                <article className="ex-card" key={exercise.id} style={{ animationDelay: `${i * 60}ms` }}>
                  <button
                    type="button"
                    className="ex-media"
                    onClick={() => image && setZoomed(exercise)}
                    disabled={!image}
                    aria-label={`Zoom ${exercise.name}`}
                  >
                    {image ? (
                      <img src={image} alt={exercise.name} loading="lazy" />
                    ) : (
                      <span className="no-media">
                        <i className="fas fa-image"></i> No animation available
                      </span>
                    )}
                    {image && (
                      <span className="zoom-hint">
                        <i className="fas fa-expand"></i>
                      </span>
                    )}
                  </button>
                  <div className="ex-body">
                    <h3>{titleCase(exercise.name)}</h3>
                    {exercise.bodyPart && <span className="tag">{titleCase(exercise.bodyPart)}</span>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {zoomed && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.name}
          onMouseDown={(e) => e.target === e.currentTarget && setZoomed(null)}
        >
          <div className="lightbox">
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setZoomed(null)}>
              <i className="fas fa-times"></i>
            </button>
            <img src={(zoomed.gifDataUrl ?? zoomed.gifUrl) as string} alt={zoomed.name} />
            <h3>{titleCase(zoomed.name)}</h3>
          </div>
        </div>
      )}
    </main>
  );
}
