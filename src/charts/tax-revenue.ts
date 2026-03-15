import * as d3 from 'd3';
import type { FinancialDataPoint } from '../types';

const MARGIN = { top: 30, right: 130, bottom: 50, left: 85 };
const HEIGHT = 400;

export class TaxRevenue {
  private svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, undefined>;

  constructor(containerId: string) {
    this.svg = d3.select<SVGSVGElement, unknown>(`#${containerId}`);
  }

  init(data: FinancialDataPoint[]): void {
    const container = (this.svg.node() as SVGSVGElement).parentElement!;
    const width = container.clientWidth || 500;
    const innerW = width - MARGIN.left - MARGIN.right;
    const innerH = HEIGHT - MARGIN.top - MARGIN.bottom;

    this.svg
      .attr('width', width)
      .attr('height', HEIGHT)
      .attr('viewBox', `0 0 ${width} ${HEIGHT}`);

    const g = this.svg.append('g')
      .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    // Sort oldest to newest
    const sorted = [...data].sort((a, b) => a.fiscal_year - b.fiscal_year);

    // Y scale: fiscal years
    const yScale = d3.scaleBand()
      .domain(sorted.map((d) => d.fiscal_year.toString()))
      .range([0, innerH])
      .padding(0.25);

    // X scale: diverging — center at 0, right = revenue, left = cost
    const maxRev = d3.max(sorted, (d) => d.dc_total_revenue) ?? 1;
    const xScale = d3.scaleLinear()
      .domain([-maxRev * 0.15, maxRev])
      .range([0, innerW]);

    const cx = xScale(0);

    // Center line
    g.append('line')
      .attr('x1', cx).attr('x2', cx)
      .attr('y1', 0).attr('y2', innerH)
      .attr('stroke', '#e2e8f0')
      .attr('stroke-width', 1);

    // Revenue bars (right, green)
    g.selectAll('.bar-revenue')
      .data(sorted)
      .join('rect')
      .attr('class', 'bar-revenue')
      .attr('x', cx)
      .attr('y', (d) => yScale(d.fiscal_year.toString()) ?? 0)
      .attr('width', 0)
      .attr('height', yScale.bandwidth())
      .attr('fill', '#16a34a')
      .attr('rx', 2)
      .transition().duration(1000).delay((_, i) => i * 80)
      .attr('width', (d) => xScale(d.dc_total_revenue) - cx);

    // Cost bars (left, red) — just 4% of revenue
    g.selectAll('.bar-cost')
      .data(sorted)
      .join('rect')
      .attr('class', 'bar-cost')
      .attr('x', (d) => xScale(-(d.dc_total_revenue * 0.04)))
      .attr('y', (d) => yScale(d.fiscal_year.toString()) ?? 0)
      .attr('width', 0)
      .attr('height', yScale.bandwidth())
      .attr('fill', '#dc2626')
      .attr('rx', 2)
      .transition().duration(1000).delay((_, i) => i * 80)
      .attr('width', (d) => cx - xScale(-(d.dc_total_revenue * 0.04)));

    // Revenue labels
    g.selectAll('.label-revenue')
      .data(sorted)
      .join('text')
      .attr('class', 'label-revenue')
      .attr('x', (d) => xScale(d.dc_total_revenue) + 5)
      .attr('y', (d) => (yScale(d.fiscal_year.toString()) ?? 0) + yScale.bandwidth() / 2 + 4)
      .attr('font-size', '10px')
      .attr('fill', '#16a34a')
      .attr('font-weight', '600')
      .text((d) => `$${(d.dc_total_revenue / 1e9).toFixed(2)}B`);

    // Y axis (years)
    g.append('g')
      .attr('class', 'axis axis-y')
      .call(d3.axisLeft(yScale).tickSize(0))
      .call((ax) => ax.select('.domain').remove());

    // X axis
    g.append('g')
      .attr('class', 'axis axis-x')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale)
        .tickFormat((d) => {
          const v = +d;
          if (v < 0) return `-$${Math.abs(v / 1e9).toFixed(1)}B`;
          return `$${(v / 1e9).toFixed(1)}B`;
        })
        .ticks(5)
      );

    // Tax rate line (secondary)
    const taxRateH = 60;
    const taxRateY = innerH + 30;
    const xTax = d3.scaleLinear()
      .domain(d3.extent(sorted, (d) => d.fiscal_year) as [number, number])
      .range([0, innerW]);
    const yTax = d3.scaleLinear()
      .domain([0.8, 1.1])
      .range([taxRateY + taxRateH, taxRateY]);

    const taxLine = d3.line<FinancialDataPoint>()
      .x((d) => xTax(d.fiscal_year))
      .y((d) => yTax(d.residential_tax_rate))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(sorted)
      .attr('d', taxLine)
      .attr('fill', 'none')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 2);

    g.append('text')
      .attr('x', 0).attr('y', taxRateY - 4)
      .attr('font-size', '10px').attr('fill', '#f59e0b')
      .text('Residential tax rate ↓ (per $100)');
  }
}
