import * as d3 from 'd3';

export function fadeIn(selector: string, duration = 600): void {
  d3.select(selector)
    .style('opacity', 0)
    .transition()
    .duration(duration)
    .style('opacity', 1);
}

export function fadeOut(selector: string, duration = 400): void {
  d3.select(selector)
    .transition()
    .duration(duration)
    .style('opacity', 0);
}

export function slideInFromRight(selector: string, duration = 800): void {
  d3.select(selector)
    .style('opacity', 0)
    .style('transform', 'translateX(40px)')
    .transition()
    .duration(duration)
    .ease(d3.easeCubicOut)
    .style('opacity', 1)
    .style('transform', 'translateX(0)');
}

export function animateCounter(
  element: HTMLElement,
  targetValue: number,
  duration = 1000,
  formatter: (n: number) => string = (n) => Math.round(n).toLocaleString()
): void {
  const startValue = 0;
  const startTime = performance.now();

  function step(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = d3.easeCubicOut(progress);
    const current = startValue + (targetValue - startValue) * eased;
    element.textContent = formatter(current);
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}
