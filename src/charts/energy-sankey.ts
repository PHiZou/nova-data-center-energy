import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';
import type { EnergyMixItem } from '../types';

interface SankeyNode {
  id: string;
  name: string;
  color: string;
  x0?: number; x1?: number;
  y0?: number; y1?: number;
  value?: number;
  index?: number;
}

interface SankeyLink {
  source: string | SankeyNode;
  target: string | SankeyNode;
  value: number;
  width?: number;
  y0?: number;
  y1?: number;
  index?: number;
}

const NODE_COLORS: Record<string, string> = {
  'Natural Gas':          '#ef4444',
  'Nuclear':              '#8b5cf6',
  'Renewables':           '#22c55e',
  'Coal':                 '#78716c',
  'Offshore Wind':        '#0ea5e9',
  'Other':                '#06b6d4',
  'Dominion Energy Grid': '#64748b',
  'Data Centers':         '#dc2626',
  'Residential':          '#94a3b8',
  'Commercial':           '#cbd5e1',
  'Industrial':           '#e2e8f0',
};

const SOURCE_NODES: SankeyNode[] = [
  'Natural Gas', 'Nuclear', 'Renewables', 'Coal', 'Offshore Wind', 'Other',
].map((name) => ({ id: name, name, color: NODE_COLORS[name] }));

const GRID_NODE: SankeyNode = {
  id: 'Dominion Energy Grid',
  name: 'Dominion Energy Grid',
  color: NODE_COLORS['Dominion Energy Grid'],
};

const CONSUMER_NODES: SankeyNode[] = [
  { id: 'Data Centers', name: 'Data Centers (24%)', color: NODE_COLORS['Data Centers'] },
  { id: 'Residential',  name: 'Residential (40%)',  color: NODE_COLORS['Residential'] },
  { id: 'Commercial',   name: 'Commercial (22%)',    color: NODE_COLORS['Commercial'] },
  { id: 'Industrial',   name: 'Industrial (14%)',    color: NODE_COLORS['Industrial'] },
];

const CONSUMER_FRACTIONS: Record<string, number> = {
  'Data Centers': 0.24,
  'Residential':  0.40,
  'Commercial':   0.22,
  'Industrial':   0.14,
};

export class EnergySankey {
  private readonly containerId: string;

  constructor(containerId: string) {
    this.containerId = containerId;
  }

  init(energyMix: EnergyMixItem[]): void {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    container.innerHTML = '';

    const width  = container.clientWidth || 960;
    const height = 450;
    const margin = { top: 28, right: 180, bottom: 28, left: 20 };

    const svg = d3.select<HTMLElement, unknown>(`#${this.containerId}`)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .style('width', '100%')
      .style('height', `${height}px`);

    // Build source GWh values from energyMix data
    const validMix = (energyMix ?? []).filter((d) => d != null);
    const latestYear = validMix.length ? (d3.max(validMix, (d) => d.year) ?? 0) : 0;
    const yearData = validMix.filter((d) => d.year === latestYear);

    const sourceGwh: Record<string, number> = {};
    for (const node of SOURCE_NODES) {
      const match = yearData.find((d) => d.source === node.id || d.label === node.name);
      sourceGwh[node.id] = match?.generation_gwh ?? 1000;
    }
    const totalGwh = Object.values(sourceGwh).reduce((a, b) => a + b, 0);

    const sankeyNodes: SankeyNode[] = [
      ...SOURCE_NODES,
      GRID_NODE,
      ...CONSUMER_NODES,
    ];

    const sankeyLinks: SankeyLink[] = [
      ...SOURCE_NODES.map((n) => ({
        source: n.id, target: GRID_NODE.id, value: sourceGwh[n.id],
      })),
      ...CONSUMER_NODES.map((n) => ({
        source: GRID_NODE.id, target: n.id, value: totalGwh * CONSUMER_FRACTIONS[n.id],
      })),
    ];

    const layout = sankey<SankeyNode, SankeyLink>()
      .nodeId((d) => d.id)
      .nodeWidth(18)
      .nodePadding(14)
      .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]]);

    const { nodes: layoutNodes, links: layoutLinks } = layout({
      nodes: sankeyNodes.map((d) => ({ ...d })),
      links: sankeyLinks.map((d) => ({ ...d })),
    });

    // Tooltip (body-level to escape SVG overflow)
    const tooltip = d3.select('body')
      .append('div')
      .attr('class', 'sankey-tooltip')
      .style('position', 'absolute')
      .style('pointer-events', 'none')
      .style('background', '#0f172a')
      .style('border', '1px solid #334155')
      .style('border-radius', '6px')
      .style('padding', '8px 12px')
      .style('color', '#f1f5f9')
      .style('font-size', '12px')
      .style('opacity', '0')
      .style('z-index', '200');

    // Links
    svg.append('g').attr('fill', 'none')
      .selectAll('path')
      .data(layoutLinks)
      .join('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d) => (d.source as SankeyNode).color ?? '#475569')
      .attr('stroke-opacity', 0.35)
      .attr('stroke-width', (d) => Math.max(1, d.width ?? 1))
      .on('mouseover', function (event: MouseEvent, d) {
        d3.select(this).attr('stroke-opacity', 0.65);
        tooltip.style('opacity', '1').html(
          `<strong>${(d.source as SankeyNode).name} → ${(d.target as SankeyNode).name}</strong><br/>
           ${d3.format(',.0f')(d.value)} GWh`
        );
      })
      .on('mousemove', (_event: MouseEvent, _d: unknown) => {
        const e = _event as MouseEvent;
        tooltip.style('left', `${e.pageX + 12}px`).style('top', `${e.pageY - 28}px`);
      })
      .on('mouseout', function () {
        d3.select(this).attr('stroke-opacity', 0.35);
        tooltip.style('opacity', '0');
      });

    // Nodes
    const nodeG = svg.append('g').selectAll('g')
      .data(layoutNodes)
      .join('g');

    nodeG.append('rect')
      .attr('x',      (d) => d.x0 ?? 0)
      .attr('y',      (d) => d.y0 ?? 0)
      .attr('width',  (d) => (d.x1 ?? 0) - (d.x0 ?? 0))
      .attr('height', (d) => Math.max(1, (d.y1 ?? 0) - (d.y0 ?? 0)))
      .attr('fill',   (d) => (d as SankeyNode).color)
      .attr('rx', 3).attr('opacity', 0.9)
      .on('mouseover', function (event: MouseEvent, d) {
        tooltip.style('opacity', '1').html(
          `<strong>${(d as SankeyNode).name}</strong><br/>${d3.format(',.0f')(d.value ?? 0)} GWh`
        );
      })
      .on('mousemove', (_event: MouseEvent, _d: unknown) => {
        const e = _event as MouseEvent;
        tooltip.style('left', `${e.pageX + 12}px`).style('top', `${e.pageY - 28}px`);
      })
      .on('mouseout', () => { tooltip.style('opacity', '0'); });

    // Labels
    nodeG.append('text')
      .attr('x', (d) => ((d.x1 ?? 0) < width / 2) ? (d.x0 ?? 0) - 6 : (d.x1 ?? 0) + 6)
      .attr('y', (d) => ((d.y0 ?? 0) + (d.y1 ?? 0)) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d) => ((d.x1 ?? 0) < width / 2) ? 'end' : 'start')
      .attr('fill', '#e2e8f0')
      .attr('font-size', 11)
      .text((d) => (d as SankeyNode).name);

    // Title
    svg.append('text')
      .attr('x', width / 2).attr('y', 16)
      .attr('text-anchor', 'middle')
      .attr('fill', '#f1f5f9').attr('font-size', 13).attr('font-weight', 700)
      .text('Energy Flow: Sources → Dominion Grid → Consumers');
  }
}
