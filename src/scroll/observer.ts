type StepCallback = (step: string, entry: IntersectionObserverEntry) => void;

export class ScrollObserver {
  private observer: IntersectionObserver;
  private callbacks: Map<string, StepCallback> = new Map();

  constructor() {
    this.observer = new IntersectionObserver(
      (entries) => this.handleIntersections(entries),
      {
        rootMargin: '-20% 0px -50% 0px',
        threshold: 0
      }
    );
  }

  observe(selector: string, callback: StepCallback): void {
    const elements = document.querySelectorAll<HTMLElement>(selector);
    elements.forEach((el) => {
      const step = el.dataset.step;
      if (step) {
        this.callbacks.set(step, callback);
        this.observer.observe(el);
      }
    });
  }

  private handleIntersections(entries: IntersectionObserverEntry[]): void {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement;
        const step = el.dataset.step;
        if (step) {
          const callback = this.callbacks.get(step);
          if (callback) {
            callback(step, entry);
          }
          // Update active step styling
          document.querySelectorAll('.scroll-step').forEach((s) =>
            s.classList.remove('active')
          );
          el.classList.add('active');
        }
      }
    });
  }

  disconnect(): void {
    this.observer.disconnect();
  }
}

export function setupNavHighlighting(): void {
  const sections = document.querySelectorAll<HTMLElement>('.scroll-section');
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav-link');
  const nav = document.getElementById('site-nav');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
  );

  sections.forEach((s) => sectionObserver.observe(s));

  // Nav scroll shadow
  window.addEventListener('scroll', () => {
    if (nav) {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }
  });
}
