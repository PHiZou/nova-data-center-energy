import * as d3 from 'd3';
import type { Company } from '../types';

export class CompanyTreemap {
  private container: d3.Selection<HTMLElement, unknown, HTMLElement, undefined>;

  constructor(containerId: string) {
    this.container = d3.select<HTMLElement, unknown>(`#${containerId}`);
  }

  init(data: Company[]): void {
    const el = this.container.node() as HTMLElement;
    const width = el.clientWidth || 500;
    const height = 350;

    const svg = this.container.append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const tooltip = d3.select('#treemap-tooltip');

    interface RootDatum { name: string; children: Company[] }
    interface LeafDatum extends Company { name?: string; children?: Company[] }

    const root = d3.hierarchy<RootDatum | LeafDatum>({ name: 'root', children: data })
      .sum((d) => (d as LeafDatum).total_capacity_mw ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    const treemap = d3.treemap<RootDatum | LeafDatum>()
      .size([width, height])
      .padding(3)
      .round(true);

    treemap(root);

    type TreeLeaf = d3.HierarchyRectangularNode<LeafDatum>;

    const cells = svg.selectAll<SVGGElement, TreeLeaf>('g')
      .data((root as d3.HierarchyRectangularNode<unknown>).leaves() as TreeLeaf[])
      .join('g')
      .attr('transform', (d) => `translate(${d.x0},${d.y0})`);

    cells.append('rect')
      .attr('width', (d) => d.x1 - d.x0)
      .attr('height', (d) => d.y1 - d.y0)
      .attr('fill', (d) => d.data.color)
      .attr('rx', 4)
      .attr('opacity', 0)
      .transition().duration(800).delay((_, i) => i * 60)
      .attr('opacity', 0.85);

    // Operator name
    cells.append('text')
      .attr('x', 6)
      .attr('y', 16)
      .attr('font-size', (d) => {
        const w = d.x1 - d.x0;
        return w > 80 ? '11px' : '9px';
      })
      .attr('fill', 'white')
      .attr('font-weight', '600')
      .attr('pointer-events', 'none')
      .text((d) => {
        const w = d.x1 - d.x0;
        return w > 50 ? d.data.operator.replace('Amazon (', '').replace(')', '') : '';
      });

    // GW label
    cells.append('text')
      .attr('x', 6)
      .attr('y', 30)
      .attr('font-size', '10px')
      .attr('fill', 'rgba(255,255,255,0.8)')
      .attr('pointer-events', 'none')
      .text((d) => {
        const w = d.x1 - d.x0;
        const h = d.y1 - d.y0;
        return w > 60 && h > 35 ? `${(d.data.total_capacity_mw / 1000).toFixed(1)} GW` : '';
      });

    // Tooltip
    cells.on('mouseover', (event: MouseEvent, d) => {
      tooltip
        .classed('hidden', false)
        .html(`
          <strong>${d.data.operator}</strong><br/>
          Capacity: <strong>${(d.data.total_capacity_mw / 1000).toFixed(1)} GW</strong><br/>
          Facilities: ${d.data.facilities_count}<br/>
          Pipeline: ${(d.data.pipeline_mw / 1000).toFixed(1)} GW more<br/>
          Loudoun: ${(d.data.loudoun_mw / 1000).toFixed(1)} GW
        `)
        .style('left', `${event.offsetX + 12}px`)
        .style('top', `${event.offsetY - 10}px`);
    });

    cells.on('mouseout', () => {
      tooltip.classed('hidden', true);
    });
  }
}
