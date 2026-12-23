import { useEffect, useState } from 'react';
import { resetVision, subscribeVideoFrames } from '../api/bff';
import { useToast } from '../components/Toast';

const TIPS = [
  { icon: 'fa-camera', text: 'Allow the camera and stand fully in frame.' },
  { icon: 'fa-sun', text: 'Use good lighting so your joints are easy to track.' },
  { icon: 'fa-redo', text: 'Press Reset to restart your rep and calorie count.' },
];

export default function VirtualPage() {
  const { notify } = useToast();
  const [active, setActive] = useState(false);
  const [frame, setFrame] = useState<string | null>(null);
  const [disconnected, setDisconnected] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [slow, setSlow] = useState(false);

  // If no frame arrives for a while, tell the user instead of spinning forever.
  useEffect(() => {
    setSlow(false);
    if (!active || frame !== null) return;
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, [active, frame]);

  useEffect(() => {
    if (!active) return;
    setFrame(null);
    setDisconnected(false);
    const close = subscribeVideoFrames(
      (f) => setFrame(`data:image/jpeg;base64,${f.jpegBase64}`),
      (err) => {
        console.error('Video stream error:', err);
        setDisconnected(true);
        setActive(false);
      },
    );
    return close;
  }, [active]);

  async function handleReset() {
    setResetting(true);
    try {
      await resetVision();
      notify('Tracking has been reset.', 'success');
    } catch (err) {
      console.error('Error resetting:', err);
      notify('Could not reset. Please try again.', 'error');
    } finally {
      setResetting(false);
    }
  }

  const live = active && frame !== null;

  return (
    <main className="virtual">
      <div className="ambient" aria-hidden="true">
        <span className="orb o1"></span>
        <span className="orb o2"></span>
        <span className="orb o3"></span>
      </div>

      {!active && (
        <section className="v-intro">
          <span className="eyebrow">
            <i className="fas fa-bolt"></i> Live AI trainer
          </span>
          <h1>
            Try our <span className="gradient-text">virtual fitness center</span>
          </h1>
          <p>Real-time pose detection that counts your reps and tracks calories while you move.</p>
          {disconnected && (
            <p className="v-warning" role="alert">
              <i className="fas fa-exclamation-triangle"></i> Video stream disconnected.
            </p>
          )}
          <button className="btn btn-xl pulse" onClick={() => setActive(true)}>
            <i className="fas fa-play"></i> {disconnected ? 'Reconnect' : 'Start session'}
          </button>
          <ul className="v-tips">
            {TIPS.map((tip, i) => (
              <li key={tip.text} style={{ animationDelay: `${i * 120}ms` }}>
                <i className={`fas ${tip.icon}`}></i>
                {tip.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {active && (
        <section className="v-stage">
          <div className="v-frame">
            <span className={`live-badge ${live ? 'on' : ''}`}>
              <span className="dot"></span> {live ? 'LIVE' : 'CONNECTING'}
            </span>
            {frame ? (
              <img src={frame} alt="Live pose detection feed" />
            ) : (
              <div className="v-loading">
                <span className="spinner big"></span>
                <p>{slow ? 'Still waiting for video…' : 'Connecting to the camera…'}</p>
                {slow && (
                  <p className="v-hint">
                    Make sure the camera is free (close other apps using it) and the backend services are running.
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="v-controls">
            <button className="btn" onClick={handleReset} disabled={resetting || !live}>
              {resetting ? <span className="spinner"></span> : <i className="fas fa-redo"></i>}
              Reset
            </button>
            <button className="btn btn-ghost" onClick={() => setActive(false)}>
              <i className="fas fa-stop"></i> End session
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
