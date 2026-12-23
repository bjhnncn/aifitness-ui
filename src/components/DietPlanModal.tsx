import { useEffect } from 'react';
import type { DietPlan } from '../api/types';

export default function DietPlanModal({ plan, onClose }: { plan: DietPlan; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={plan.title}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-card diet-modal">
        <button type="button" className="modal-close" aria-label="Close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>
        <h2>{plan.title}</h2>
        <ol className="meal-list">
          {plan.meals.map((meal, index) => (
            <li className="meal-item" key={index} style={{ animationDelay: `${index * 80}ms` }}>
              <span className="meal-index">{index + 1}</span>
              <div>
                <strong>Meal {index + 1}</strong>
                <p>{meal}</p>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-block" onClick={onClose}>
          Back to menu
        </button>
      </div>
    </div>
  );
}
