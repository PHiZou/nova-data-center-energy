import * as d3 from 'd3';

export class Tooltip {
  private el: d3.Selection<HTMLElement, unknown, HTMLElement, undefined>;

  constructor(id: string) {
    this.el = d3.select<HTMLElement, unknown>(`#${id}`);
  }

  show(html: string, event: MouseEvent): void {
    const container = (event.currentTarget as HTMLElement).closest('.viz-container') as HTMLElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left + 12;
    const y = event.clientY - rect.top - 10;

    this.el
      .classed('hidden', false)
      .html(html)
      .style('left', `${x}px`)
      .style('top', `${y}px`);
  }

  hide(): void {
    this.el.classed('hidden', true);
  }

  static format = {
    mw: (mw: number) => `${mw.toLocaleString()} MW`,
    gw: (mw: number) => `${(mw / 1000).toFixed(1)} GW`,
    homes: (mw: number) => `${(mw * 800).toLocaleString()} homes`,
    pct: (p: number) => `${p.toFixed(1)}%`,
    mgd: (m: number) => `${m.toFixed(1)} MGD`,
    dollars: (d: number) => `$${(d / 1e9).toFixed(2)}B`,
    year: (y: number) => y.toString(),
  };
}
