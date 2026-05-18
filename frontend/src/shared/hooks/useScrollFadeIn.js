import { useEffect } from 'react';

export function useScrollFadeIn() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      // Fallback: immediately show all scroll-fade-in elements
      document.querySelectorAll('.scroll-fade-in').forEach(el => {
        el.classList.add('visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.scroll-fade-in').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}
