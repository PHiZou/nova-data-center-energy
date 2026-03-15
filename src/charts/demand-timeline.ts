import * as d3 from 'd3';
import type { DemandDataPoint } from '../types';

const MARGIN = { top: 50, right: 60, bottom: 60, left: 75 };
const HEIGHT = 400;

export class DemandTimeline {
  private svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, undefined>;
  private g!: d3.Selection<SVGGElement, unknown, HTMLElement, undefined>;
  private width = 0;
  private innerWidth = 0;
  private innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  private data: DemandDataPoint[] = [];
  private xScale!: d3.ScaleLinear<number, number>;
  private yScale!: d3.ScaleLinear<number, number>;
  private currentYear = 2026;

  constructor(containerId: string) {
    this.svg = d3.select<SVGSVGElement, unknown>(`#${containerId}`);
  }

  init(data: DemandDataPoint[]): void {
    this.data = data;
    const container = (this.svg.node() as SVGSVGElement).parentElement!;
    this.width = container.clientWidth || 600;
    this.innerWidth = this.width - MARGIN.left - MARGIN.right;

    this.svg
      .attr('width', this.width)
      .attr('height', HEIGHT)
      .attr('viewBox', `0 0 ${this.width} ${HEIGHT}`);

    this.g = this.svg.append('g')
      .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    this.xScale = d3.scaleLinear()
      .domain([2015, 2035])
      .range([0, this.innerWidth]);

    this.yScale = d3.scaleLinear()
      .domain([0, 65000])
      .range([this.innerHeight, 0]);

    this.drawAxes();
    this.drawAreas();
    this.drawAnnotations();

    // Responsive
    const resizeObserver = new ResizeObserver(() => {
      const newWidth = container.clientWidth;
      if (Math.abs(newWidth - this.width) > 20) {
        this.width = newWidth;
        this.innerWidth = this.width - MARGIN.left - MARGIN.right;
        this.svg.attr('width', this.width).attr('viewBox', `0 0 ${this.width} ${HEIGHT}`);
        this.xScale.range([0, this.innerWidth]);
        this.svg.selectAll('*').remove();
        this.g = this.svg.append('g').attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);
        this.drawAxes();
        this.drawAreas();
        this.drawAnnotations();
      }
    });
    resizeObserver.observe(container);
  }

  private drawAxes(): void {
    // Grid lines
    this.g.append('g').attr('class', 'grid-lines')
      .selectAll('line')
      .data(this.yScale.ticks(6))
      .join('line')
      .attr('x1', 0).attr('x2', this.innerWidth)
      .attr('y1', (d) => this.yScale(d))
      .attr('y2', (d) => this.yScale(d))
      .attr('stroke', '#f1f5f9')
      .attr('stroke-dasharray', '3,3');

    // X axis
    this.g.append('g')
      .attr('class', 'axis axis-x')
      .attr('transform', `translate(0,${this.innerHeight})`)
      .call(d3.axisBottom(this.xScale).tickFormat((d) => d.toString()).ticks(10));

    // Y axis
    this.g.append('g')
      .attr('class', 'axis axis-y')
      .call(d3.axisLeft(this.yScale).tickFormat((d) => `${(+d / 1000).toFixed(0)} GW`).ticks(6));

    // Y label
    this.g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', -60)
      .attr('x', -this.innerHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#64748b')
      .text('Gigawatts');

    // Projected region shading
    const projStart = this.xScale(2026);
    this.g.append('rect')
      .attr('class', 'projected-region')
      .attr('x', projStart)
      .attr('y', 0)
      .attr('width', this.innerWidth - projStart)
      .attr('height', this.innerHeight)
      .attr('fill', '#f8fafc')
      .attr('opacity', 0.7);

    this.g.append('line')
      .attr('class', 'projection-line')
      .attr('x1', projStart).attr('x2', projStart)
      .attr('y1', 0).attr('y2', this.innerHeight)
      .attr('stroke', '#94a3b8')
      .attr('stroke-dasharray', '6,3')
      .attr('stroke-width', 1.5);

    this.g.append('text')
      .attr('x', projStart + 6)
      .attr('y', 16)
      .attr('font-size', '10px')
      .attr('fill', '#94a3b8')
      .text('Projected →');
  }

  private drawAreas(): void {
    const areaOther = d3.area<DemandDataPoint>()
      .x((d) => this.xScale(d.year))
      .y0(this.innerHeight)
      .y1((d) => this.yScale(d.total_virginia_demand_mw))
      .curve(d3.curveMonotoneX);

    const areaDC = d3.area<DemandDataPoint>()
      .x((d) => this.xScale(d.year))
      .y0(this.innerHeight)
      .y1((d) => this.yScale(d.data_center_demand_mw))
      .curve(d3.curveMonotoneX);

    // Total demand (other)
    const pathOther = this.g.append('path')
      .datum(this.data)
      .attr('class', 'area-other')
      .attr('d', areaOther)
      .attr('fill', '#94a3b8')
      .attr('opacity', 0.4);

    // DC demand
    const pathDC = this.g.append('path')
      .datum(this.data)
      .attr('class', 'area-dc')
      .attr('d', areaDC)
      .attr('fill', '#dc2626')
      .attr('opacity', 0.75);

    // Animate draw from left
    [pathOther, pathDC].forEach((path) => {
      const totalLength = (path.node() as SVGPathElement).getTotalLength();
      path
        .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(1800)
        .ease(d3.easeCubicInOut)
        .attr('stroke-dashoffset', 0);
    });

    // Hover interaction
    const bisect = d3.bisector((d: DemandDataPoint) => d.year).left;
    const cursor = this.g.append('line')
      .attr('class', 'cursor-line')
      .attr('y1', 0).attr('y2', this.innerHeight)
      .attr('stroke', '#64748b')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,2')
      .attr('opacity', 0);

    this.svg.on('mousemove', (event: MouseEvent) => {
      const [mx] = d3.pointer(event, this.g.node()!);
      const year = Math.round(this.xScale.invert(mx));
      const idx = bisect(this.data, year, 1);
      const d = this.data[Math.min(idx, this.data.length - 1)];
      if (!d) return;

      cursor.attr('x1', this.xScale(d.year)).attr('x2', this.xScale(d.year)).attr('opacity', 1);
    });

    this.svg.on('mouseleave', () => {
      cursor.attr('opacity', 0);
    });
  }

  private drawAnnotations(): void {
    const annotations = [
      { year: 2021, label: 'Post-pandemic\nboom', dy: -60 },
      { year: 2024, label: 'AI inflection\n(24% of VA power)', dy: -80 },
      { year: 2025, label: 'Dominion pauses\nnew connections', dy: -50 },
    ];

    annotations.forEach(({ year, label, dy }) => {
      const d = this.data.find((p) => p.year === year);
      if (!d) return;
      const x = this.xScale(year);
      const y = this.yScale(d.data_center_demand_mw);

      this.g.append('line')
        .attr('x1', x).attr('x2', x)
        .attr('y1', y).attr('y2', y + dy + 30)
        .attr('stroke', '#dc2626')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '3,2')
        .attr('opacity', 0.7);

      this.g.append('circle')
        .attr('cx', x).attr('cy', y)
        .attr('r', 4)
        .attr('fill', '#dc2626')
        .attr('stroke', 'white')
        .attr('stroke-width', 1.5);

      label.split('\n').forEach((line, i) => {
        this.g.append('text')
          .attr('x', x + 4)
          .attr('y', y + dy + (i * 13))
          .attr('font-size', '10px')
          .attr('fill', '#1e293b')
          .text(line);
      });
    });
  }

  update(step: string): void {
    switch (step) {
      case 'demand-1':
        // Highlight 2020 area
        this.g.selectAll('.area-dc').transition().duration(600).attr('opacity', 0.8);
        this.currentYear = 2021;
        break;
      case 'demand-2':
        // Show full to 2025
        this.currentYear = 2025;
        this.g.selectAll('.area-dc').transition().duration(600).attr('opacity', 0.85);
        break;
      case 'demand-3':
        // Keep same, household equiv driven from main
        this.currentYear = 2024;
        break;
      case 'demand-4':
        // Show full to 2035
        this.currentYear = 2035;
        this.g.selectAll('.projected-region').transition().duration(600).attr('opacity', 0.4);
        break;
    }
  }

  getEquivalentHomes(year: number): number {
    const d = this.data.find((p) => p.year === year);
    return d ? d.data_center_demand_mw * 800 : 0;
  }
}
