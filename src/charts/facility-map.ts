import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import type { Facility } from '../types';
import { Tooltip } from '../ui/tooltip';

const OPERATOR_COLORS: Record<string, string> = {
  'Amazon (AWS)': '#ff9900',
  'Microsoft': '#00a4ef',
  'Google': '#4285f4',
  'Meta': '#0668e1',
  'Equinix': '#e31937',
  'QTS/Digital Realty': '#7c3aed',
  'CyrusOne': '#0891b2',
  'Iron Mountain': '#92400e',
  'NTT Global': '#065f46',
};

const NOVA_COUNTIES = ['51107', '51153', '51059', '51683', '51685'];
const COUNTY_NAMES: Record<string, string> = {
  '51107': 'Loudoun County',
  '51153': 'Prince William County',
  '51059': 'Fairfax County',
  '51683': 'Manassas',
  '51685': 'Manassas Park',
};

export class FacilityMap {
  private svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, undefined>;
  private g: d3.Selection<SVGGElement, unknown, HTMLElement, undefined>;
  private projection!: d3.GeoProjection;
  private path!: d3.GeoPath;
  private width = 0;
  private height = 500;
  private tooltip: Tooltip;
  private facilities: Facility[] = [];

  constructor(containerId: string) {
    this.svg = d3.select<SVGSVGElement, unknown>(`#${containerId}`);
    this.g = this.svg.append('g');
    this.tooltip = new Tooltip('map-tooltip');
  }

  init(topology: unknown, facilities: Facility[]): void {
    this.facilities = facilities;
    const container = (this.svg.node() as SVGSVGElement).parentElement!;
    this.width = container.clientWidth || 600;

    this.svg
      .attr('width', this.width)
      .attr('height', this.height)
      .attr('viewBox', `0 0 ${this.width} ${this.height}`);

    // Set up projection centered on NOVA
    this.projection = d3.geoMercator()
      .center([-77.45, 39.0])
      .scale(50000)
      .translate([this.width / 2, this.height / 2]);

    this.path = d3.geoPath().projection(this.projection);

    // Draw counties from TopoJSON
    const topo = topology as { objects: { counties: object; states: object } };
    const counties = topojson.feature(
      topology as Parameters<typeof topojson.feature>[0],
      topo.objects.counties as Parameters<typeof topojson.feature>[1]
    );

    type CountyFeature = { type: string; id?: string; properties?: { name?: string }; geometry: unknown };
    const novaCounties = (counties as { features: CountyFeature[] }).features.filter(
      (f) => NOVA_COUNTIES.includes(f.id as string)
    );

    // Background state outline (Virginia)
    const states = topojson.feature(
      topology as Parameters<typeof topojson.feature>[0],
      topo.objects.states as Parameters<typeof topojson.feature>[1]
    );
    type StateFeature = { type: string; id?: string; geometry: unknown };
    const virginia = (states as { features: StateFeature[] }).features.find((f) => f.id === '51');

    if (virginia) {
      this.g.append('path')
        .datum(virginia)
        .attr('class', 'state-bg')
        .attr('d', this.path as unknown as string)
        .attr('fill', '#f1f5f9')
        .attr('stroke', '#cbd5e1')
        .attr('stroke-width', 1);
    }

    // Draw NOVA county fills
    this.g.selectAll<SVGPathElement, CountyFeature>('.county-boundary')
      .data(novaCounties)
      .join('path')
      .attr('class', 'county-boundary')
      .attr('d', (d) => this.path(d as Parameters<typeof this.path>[0]) ?? '')
      .attr('fill', (d) => {
        if (d.id === '51107') return '#e8f0fe';
        if (d.id === '51153') return '#fef3c7';
        return '#f0fdf4';
      })
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 1);

    // County labels
    novaCounties.forEach((county) => {
      const centroid = this.path.centroid(county as Parameters<typeof this.path.centroid>[0]);
      if (centroid && !isNaN(centroid[0])) {
        this.g.append('text')
          .attr('class', 'county-label')
          .attr('x', centroid[0])
          .attr('y', centroid[1])
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'middle')
          .attr('font-size', '11px')
          .attr('fill', '#64748b')
          .attr('pointer-events', 'none')
          .text(COUNTY_NAMES[county.id as string] ?? '');
      }
    });

    // Draw facility dots
    this.drawFacilities('operational');
    this.drawLegend();

    // Responsive resize
    const resizeObserver = new ResizeObserver(() => {
      const newWidth = container.clientWidth;
      if (Math.abs(newWidth - this.width) > 20) {
        this.width = newWidth;
        this.svg.attr('width', this.width).attr('viewBox', `0 0 ${this.width} ${this.height}`);
        this.projection.translate([this.width / 2, this.height / 2]);
        this.refresh();
      }
    });
    resizeObserver.observe(container);
  }

  private refresh(): void {
    this.g.selectAll('path').attr('d', (d) => this.path(d as Parameters<typeof this.path>[0]) ?? '');
    this.g.selectAll<SVGCircleElement, Facility>('.facility-dot')
      .attr('cx', (d) => (this.projection([d.lng, d.lat]) ?? [0, 0])[0])
      .attr('cy', (d) => (this.projection([d.lng, d.lat]) ?? [0, 0])[1]);
  }

  private drawFacilities(statusFilter: string | 'all'): void {
    this.g.selectAll('.facility-dot').remove();

    const display = statusFilter === 'show-all'
      ? this.facilities
      : this.facilities.filter((f) => f.status === 'operational' || f.status === 'under_construction');

    const dots = this.g.selectAll<SVGCircleElement, Facility>('.facility-dot')
      .data(statusFilter === 'show-all' ? this.facilities : display)
      .join('circle')
      .attr('class', 'facility-dot')
      .attr('cx', (d) => (this.projection([d.lng, d.lat]) ?? [0, 0])[0])
      .attr('cy', (d) => (this.projection([d.lng, d.lat]) ?? [0, 0])[1])
      .attr('r', (d) => Math.max(4, Math.min(30, Math.sqrt(d.capacity_mw) * 1.8)))
      .attr('fill', (d) => OPERATOR_COLORS[d.operator] ?? '#94a3b8')
      .attr('stroke', (d) => d.status !== 'operational' ? '#1e293b' : 'white')
      .attr('stroke-width', (d) => d.status !== 'operational' ? 1.5 : 1)
      .attr('stroke-dasharray', (d) => d.status === 'planned' ? '4,2' : 'none')
      .attr('opacity', (d) => {
        if (d.status === 'planned') return 0.35;
        if (d.status === 'under_construction') return 0.65;
        return 0.85;
      })
      .style('cursor', 'pointer');

    dots.on('mouseover', (event: MouseEvent, d) => {
      this.tooltip.show(
        `<strong>${d.name}</strong><br/>
         <span style="color:${OPERATOR_COLORS[d.operator] ?? '#94a3b8'}">${d.operator}</span><br/>
         Capacity: <strong>${d.capacity_mw} MW</strong><br/>
         County: ${d.county.replace('_', ' ')}<br/>
         Status: ${d.status.replace('_', ' ')}<br/>
         Year: ${d.year_opened}`,
        event
      );
      d3.select(event.currentTarget as SVGCircleElement)
        .transition().duration(150)
        .attr('opacity', 1)
        .attr('r', (_f: unknown) => Math.max(5, Math.min(32, Math.sqrt(((_f as Facility).capacity_mw)) * 2)));
    });

    dots.on('mousemove', (event: MouseEvent, d) => {
      this.tooltip.show(
        `<strong>${d.name}</strong><br/>
         <span style="color:${OPERATOR_COLORS[d.operator] ?? '#94a3b8'}">${d.operator}</span><br/>
         Capacity: <strong>${d.capacity_mw} MW</strong><br/>
         County: ${d.county.replace('_', ' ')}<br/>
         Status: ${d.status.replace('_', ' ')}<br/>
         Year: ${d.year_opened}`,
        event
      );
    });

    dots.on('mouseout', (event: MouseEvent, d) => {
      this.tooltip.hide();
      d3.select(event.currentTarget as SVGCircleElement)
        .transition().duration(150)
        .attr('opacity', d.status === 'planned' ? 0.35 : d.status === 'under_construction' ? 0.65 : 0.85)
        .attr('r', Math.max(4, Math.min(30, Math.sqrt(d.capacity_mw) * 1.8)));
    });
  }

  private drawLegend(): void {
    const legend = d3.select('#map-legend');
    legend.selectAll('*').remove();

    const operators = Object.keys(OPERATOR_COLORS);
    operators.forEach((op) => {
      const item = legend.append('div').attr('class', 'legend-item');
      item.append('div')
        .attr('class', 'legend-dot')
        .style('background-color', OPERATOR_COLORS[op]);
      item.append('span').text(op);
    });

    // Status legend
    const statusLegend = legend.append('div').attr('class', 'legend-status-row');
    [
      { label: 'Operational', opacity: '0.85', dash: 'none' },
      { label: 'Under Construction', opacity: '0.65', dash: '4px' },
      { label: 'Planned', opacity: '0.35', dash: '8px' },
    ].forEach(({ label, opacity, dash }) => {
      const item = statusLegend.append('div').attr('class', 'legend-item');
      item.append('div')
        .attr('class', 'legend-dot')
        .style('background-color', '#64748b')
        .style('opacity', opacity)
        .style('border', dash !== 'none' ? `1.5px dashed #1e293b` : 'none');
      item.append('span').text(label);
    });
  }

  update(step: string): void {
    switch (step) {
      case 'map-1':
        // Show only operational
        this.drawFacilities('operational');
        this.g.selectAll<SVGPathElement, { id?: string }>('.county-boundary')
          .transition().duration(600)
          .attr('fill', '#e8f0fe');
        break;

      case 'map-2':
        // Full color by operator
        this.drawFacilities('operational');
        this.g.selectAll<SVGCircleElement, Facility>('.facility-dot')
          .transition().duration(600)
          .attr('opacity', 0.9);
        break;

      case 'map-3':
        // Highlight Prince William
        this.drawFacilities('operational');
        this.g.selectAll<SVGPathElement, { id?: string }>('.county-boundary')
          .transition().duration(600)
          .attr('fill', (d) => d.id === '51153' ? '#fde68a' : '#e8f0fe');
        this.g.selectAll<SVGCircleElement, Facility>('.facility-dot')
          .transition().duration(600)
          .attr('opacity', (d) => d.county === 'prince_william' ? 0.95 : 0.25);
        break;

      case 'map-4':
        // Show planned too
        this.drawFacilities('show-all');
        this.g.selectAll<SVGPathElement, { id?: string }>('.county-boundary')
          .transition().duration(600)
          .attr('fill', (d) => {
            if (d.id === '51107') return '#e8f0fe';
            if (d.id === '51153') return '#fef3c7';
            return '#f0fdf4';
          });
        break;
    }
  }
}
