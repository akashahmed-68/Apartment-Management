import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircle } from 'lucide-react';
import './Carousel3D.css';

/* ─── Animated CSS Building Scene (no video needed) ─── */
const BuildingScene = () => (
  <div className="scene-root" aria-hidden="true">
    {/* Sky */}
    <div className="scene-sky" />

    {/* Stars */}
    {Array.from({ length: 60 }).map((_, i) => (
      <div
        key={i}
        className="scene-star"
        style={{
          left: `${(i * 17.3) % 100}%`,
          top: `${(i * 11.7) % 55}%`,
          width: i % 4 === 0 ? 2 : 1,
          height: i % 4 === 0 ? 2 : 1,
          animationDelay: `${(i * 0.37) % 4}s`,
          animationDuration: `${2 + (i % 3)}s`,
        }}
      />
    ))}

    {/* Moon */}
    <div className="scene-moon" />

    {/* Clouds */}
    <div className="scene-cloud cloud-1" />
    <div className="scene-cloud cloud-2" />
    <div className="scene-cloud cloud-3" />

    {/* Background buildings */}
    {[
      { l: '1%',  h: 200, w: 55,  c: 3, r: 9,  color: 'rgba(255,200,80,0.45)',  d: '0.1s' },
      { l: '8%',  h: 160, w: 42,  c: 2, r: 7,  color: 'rgba(100,180,255,0.4)', d: '0.2s' },
      { l: '15%', h: 220, w: 65,  c: 4, r: 10, color: 'rgba(255,200,80,0.4)',  d: '0.15s' },
      { l: '24%', h: 175, w: 48,  c: 3, r: 8,  color: 'rgba(100,180,255,0.4)', d: '0.3s' },
      { l: '33%', h: 190, w: 52,  c: 3, r: 8,  color: 'rgba(255,200,80,0.4)',  d: '0.25s' },
      { l: '42%', h: 210, w: 60,  c: 4, r: 9,  color: 'rgba(100,180,255,0.45)',d: '0.1s' },
      { l: '52%', h: 170, w: 46,  c: 3, r: 7,  color: 'rgba(255,200,80,0.4)',  d: '0.35s' },
      { l: '60%', h: 195, w: 55,  c: 3, r: 8,  color: 'rgba(100,180,255,0.4)', d: '0.2s' },
      { l: '69%', h: 230, w: 70,  c: 4, r: 10, color: 'rgba(255,200,80,0.5)',  d: '0.1s' },
      { l: '79%', h: 165, w: 46,  c: 3, r: 7,  color: 'rgba(100,180,255,0.4)', d: '0.3s' },
      { l: '87%', h: 200, w: 55,  c: 3, r: 9,  color: 'rgba(255,200,80,0.45)', d: '0.15s' },
      { l: '94%', h: 150, w: 40,  c: 2, r: 6,  color: 'rgba(100,180,255,0.4)', d: '0.25s' },
    ].map((b, i) => (
      <div key={i} className="scene-building bg-building" style={{ left: b.l, height: b.h, width: b.w, animationDelay: b.d }}>
        <div className="building-body" />
        <div className="building-windows" style={{ gridTemplateColumns: `repeat(${b.c}, 1fr)` }}>
          {Array.from({ length: b.c * b.r }).map((_, wi) => (
            <div
              key={wi}
              className="window"
              style={{
                background: wi % 5 === 2 ? 'rgba(255,255,255,0.04)' : b.color,
                boxShadow: wi % 5 === 2 ? 'none' : `0 0 4px ${b.color}`,
                animationDelay: `${((wi * 1.3) % 4).toFixed(1)}s`,
                animationDuration: `${3 + (wi % 5)}s`,
              }}
            />
          ))}
        </div>
      </div>
    ))}

    {/* Foreground buildings */}
    {[
      { l: '0%',  h: 300, w: 90,  c: 5, r: 13, color: 'rgba(255,210,100,0.6)',  d: '0.4s' },
      { l: '17%', h: 340, w: 110, c: 6, r: 15, color: 'rgba(120,190,255,0.55)', d: '0.5s' },
      { l: '35%', h: 270, w: 80,  c: 4, r: 11, color: 'rgba(255,210,100,0.55)', d: '0.45s' },
      { l: '53%', h: 320, w: 100, c: 5, r: 14, color: 'rgba(120,190,255,0.6)',  d: '0.35s' },
      { l: '71%', h: 290, w: 85,  c: 4, r: 12, color: 'rgba(255,210,100,0.55)', d: '0.5s' },
      { l: '88%', h: 310, w: 95,  c: 5, r: 13, color: 'rgba(120,190,255,0.55)', d: '0.4s' },
    ].map((b, i) => (
      <div key={i} className="scene-building fg-building" style={{ left: b.l, height: b.h, width: b.w, animationDelay: b.d }}>
        <div className="building-body" />
        <div className="building-windows" style={{ gridTemplateColumns: `repeat(${b.c}, 1fr)` }}>
          {Array.from({ length: b.c * b.r }).map((_, wi) => (
            <div
              key={wi}
              className="window"
              style={{
                background: wi % 7 === 3 ? 'rgba(255,255,255,0.04)' : b.color,
                boxShadow: wi % 7 === 3 ? 'none' : `0 0 5px ${b.color}`,
                animationDelay: `${((wi * 0.9) % 4).toFixed(1)}s`,
                animationDuration: `${2.5 + (wi % 4)}s`,
              }}
            />
          ))}
        </div>
      </div>
    ))}

    {/* Ground glow */}
    <div className="scene-ground" />
    {/* Dark overlay */}
    <div className="scene-overlay" />
  </div>
);

/* ─── Main Carousel ─── */
const Carousel3D = ({ slides, autoPlay = true, interval = 5000 }) => {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(null);
  const startTimeRef = useRef(null);

  const goTo = useCallback((index) => {
    if (animating) return;
    setAnimating(true);
    setCurrent((index + slides.length) % slides.length);
    setTimeout(() => setAnimating(false), 700);
  }, [animating, slides.length]);

  const next = useCallback(() => goTo(current + 1), [current, goTo]);

  // Progress bar animation
  useEffect(() => {
    if (!autoPlay) return;
    setProgress(0);
    startTimeRef.current = performance.now();

    const tick = (now) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min((elapsed / interval) * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        progressRef.current = requestAnimationFrame(tick);
      }
    };
    progressRef.current = requestAnimationFrame(tick);

    const timer = setTimeout(next, interval);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(progressRef.current);
    };
  }, [current, autoPlay, interval, next]);

  return (
    <div className="hero-carousel">
      {/* Full-screen building scene background */}
      <BuildingScene />

      {/* Slides */}
      <div className="hc-slides">
        {slides.map((slide, i) => {
          const Icon = slide.icon;
          const isActive = i === current;
          const isPrev = i === (current - 1 + slides.length) % slides.length;

          return (
            <div
              key={i}
              className={`hc-slide ${isActive ? 'is-active' : ''} ${isPrev ? 'is-prev' : ''}`}
            >
              <div className="hc-card">
                {/* Accent bar */}
                <div className="hc-card-accent" style={{ background: slide.gradient }} />

                <div className="hc-card-body">
                  {/* Icon */}
                  <div className="hc-icon" style={{ background: slide.gradient }}>
                    {Icon && <Icon size={36} color="#fff" />}
                  </div>

                  {/* Text */}
                  <h2 className="hc-title">{slide.title}</h2>
                  <p className="hc-subtitle">{slide.subtitle}</p>

                  {/* Features */}
                  {slide.features && (
                    <ul className="hc-features">
                      {slide.features.map((f, fi) => (
                        <li key={fi}>
                          <CheckCircle size={15} className="hc-check" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* CTA */}
                  {slide.cta && <div className="hc-cta">{slide.cta}</div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom bar: dots + progress */}
      <div className="hc-bottom">
        <div className="hc-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`hc-dot ${i === current ? 'active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
        <div className="hc-progress-bar">
          <div className="hc-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};

export default Carousel3D;
