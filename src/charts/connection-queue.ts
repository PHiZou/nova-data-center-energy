import * as d3 from 'd3';
import type { QueueItem } from '../types';

const MARGIN = { top: 20, right: 30, bottom: 50, left: 220 };
const ROW_H = 26;

const STATUS_COLOR: Record<string, string> = {
  approved: '#22c55e',
  pending: '#f59e0b',
  constrained: '#ef4444',
  paused: '#94a3b8',
};

export class ConnectionQueue {
  private svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, undefined>;

  constructor(containerId: string) {
    this.svg = d3.select<SVGSVGElement, unknown>(`#${containerId}`);
  }

  init(data: QueueItem[]): void {
    const container = (this.svg.node() as SVGSVGElement).parentElement!;
    const width = container.clientWidth || 700;
    const innerW = width - MARGIN.left - MARGIN.right;
    const innerH = data.length * ROW_H;
    const height = innerH + MARGIN.top + MARGIN.bottom + 50; // extra for legend

    this.svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = this.svg.append('g')
      .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    const xScale = d3.scaleTime()
      .domain([new Date('2023-06-01'), new Date('2030-12-01')])
      .range([0, innerW]);

    const yScale = d3.scaleBand()
      .domain(data.map((d) => d.id))
      .range([0, innerH])
      .padding(0.25);

    // Grid lines
    const ticks = xScale.ticks(d3.timeYear.every(1) ?? d3.timeYear);
    g.selectAll('.year-line')
      .data(ticks)
      .join('line')
      .attr('x1', (d) => xScale(d))
      .attr('x2', (d) => xScale(d))
      .attr('y1', 0).attr('y2', innerH)
      .attr('stroke', '#f1f5f9')
      .attr('stroke-width', 1);

    // TODAY line
    const today = new Date('2026-03-14');
    g.append('line')
      .attr('x1', xScale(today)).attr('x2', xScale(today))
      .attr('y1', -10).attr('y2', innerH)
      .attr('stroke', '#dc2626')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,2');

    g.append('text')
      .attr('x', xScale(today) + 4)
      .attr('y', -2)
      .attr('font-size', '10px')
      .attr('fill', '#dc2626')
      .attr('font-weight', '600')
      .text('TODAY');

    // Bars
    const tooltip = d3.select('#queue-tooltip');

    g.selectAll('.queue-bar')
      .data(data)
      .join('rect')
      .attr('class', 'queue-bar')
      .attr('x', (d) => xScale(new Date(d.request_date)))
      .attr('y', (d) => yScale(d.id) ?? 0)
      .attr('width', (d) => {
        const start = xScale(new Date(d.request_date));
        const end = xScale(new Date(d.expected_connection));
        return Math.max(0, end - start);
      })
      .attr('height', yScale.bandwidth())
      .attr('fill', (d) => STATUS_COLOR[d.status] ?? '#94a3b8')
      .attr('rx', 3)
      .attr('opacity', 0)
      .on('mouseover', (event: MouseEvent, d) => {
        tooltip
          .classed('hidden', false)
          .html(`
            <strong>${d.name}</strong><br/>
            ${d.operator} · ${d.county.replace('_', ' ')}<br/>
            Requested: ${d.requested_mw.toLocaleString()} MW<br/>
            Approved: ${d.approved_mw > 0 ? d.approved_mw.toLocaleString() + ' MW' : 'Pending'}<br/>
            Status: <strong style="color:${STATUS_COLOR[d.status]}">${d.status}</strong><br/>
            Wait: ${d.wait_years} years
          `)
          .style('left', `${event.offsetX + 12}px`)
          .style('top', `${event.offsetY - 10}px`);
        d3.select(event.currentTarget as SVGRectElement).attr('opacity', 1);
      })
      .on('mouseout', (event: MouseEvent) => {
        tooltip.classed('hidden', true);
        d3.select(event.currentTarget as SVGRectElement).attr('opacity', 0.8);
      });

    // Animate in
    g.selectAll<SVGRectElement, QueueItem>('.queue-bar')
      .transition().duration(700).delay((_, i) => i * 50)
      .attr('opacity', 0.82);

    // MW labels on bars
    g.selectAll('.bar-label')
      .data(data)
      .join('text')
      .attr('class', 'bar-label')
      .attr('x', (d) => xScale(new Date(d.request_date)) + 4)
      .attr('y', (d) => (yScale(d.id) ?? 0) + yScale.bandwidth() / 2 + 4)
      .attr('font-size', '9px')
      .attr('fill', 'white')
      .attr('pointer-events', 'none')
      .text((d) => {
        const barW = xScale(new Date(d.expected_connection)) - xScale(new Date(d.request_date));
        return barW > 80 ? `${(d.requested_mw / 1000).toFixed(1)} GW` : '';
      });

    // Y axis (project names)
    g.append('g')
      .attr('class', 'axis axis-y')
      .call(
        d3.axisLeft(yScale)
          .tickFormat((id) => {
            const item = data.find((d) => d.id === id);
            return item ? item.name.substring(0, 22) : '';
          })
          .tickSize(0)
      )
      .call((ax) => ax.select('.domain').remove())
      .selectAll('text')
      .attr('font-size', '10px');

    // X axis
    g.append('g')
      .attr('class', 'axis axis-x')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).ticks(d3.timeYear.every(1) ?? d3.timeYear).tickFormat((d) => d3.timeFormat('%Y')(d as Date)));

    // Status legend
    const legendY = innerH + MARGIN.bottom + 10;
    const statuses = Object.entries(STATUS_COLOR);
    statuses.forEach(([status, color], i) => {
      const lx = i * 130;
      g.append('rect')
        .attr('x', lx).attr('y', legendY)
        .attr('width', 12).attr('height', 12)
        .attr('fill', color).attr('rx', 2);
      g.append('text')
        .attr('x', lx + 16).attr('y', legendY + 10)
        .attr('font-size', '11px').attr('fill', '#64748b')
        .text(status.charAt(0).toUpperCase() + status.slice(1));
    });
  }
}
