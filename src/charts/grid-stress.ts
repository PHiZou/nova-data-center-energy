import * as d3 from 'd3';

interface GaugeConfig {
  id: string;
  label: string;
  utilization: number;
  paused?: boolean;
  maxUtil?: number;
  centreTopLine: string;
  centreBottomLine: string;
}

const COLOR_GREEN = '#22c55e';
const COLOR_AMBER = '#f59e0b';
const COLOR_RED   = '#ef4444';
const COLOR_TRACK = '#1e293b';

function utilizationColor(util: number): string {
  if (util >= 1.0)  return COLOR_RED;
  if (util >= 0.75) return COLOR_AMBER;
  return COLOR_GREEN;
}

const ARC_START_DEG = -135;
const ARC_END_DEG   =  135;
const ARC_TOTAL_DEG = ARC_END_DEG - ARC_START_DEG; // 270

function degToRad(d: number): number { return d * Math.PI / 180; }

const ARC_START_RAD = degToRad(ARC_START_DEG);
const ARC_END_RAD   = degToRad(ARC_END_DEG);

interface GaugeDims { outerR: number; innerR: number; cx: number; cy: number; }

function renderGauge(
  parent: d3.Selection<SVGGElement, unknown, d3.BaseType, unknown>,
  cfg: GaugeConfig,
  dims: GaugeDims,
  animate: boolean,
): void {
  const { outerR, innerR, cx, cy } = dims;
  const maxUtil = cfg.maxUtil ?? 1.0;

  // Background track
  const trackArc = d3.arc<void>()
    .innerRadius(innerR).outerRadius(outerR)
    .startAngle(ARC_START_RAD).endAngle(ARC_END_RAD).cornerRadius(4);

  parent.append('path')
    .attr('d', trackArc() ?? '').attr('fill', COLOR_TRACK)
    .attr('transform', `translate(${cx},${cy})`);

  // Danger-zone overlay for central gauge (> 100% portion)
  if (maxUtil > 1.0) {
    const dangerStartAngle = ARC_START_RAD + (ARC_TOTAL_DEG * Math.PI / 180) * (1.0 / maxUtil);
    const dangerTrackArc = d3.arc<void>()
      .innerRadius(innerR).outerRadius(outerR)
      .startAngle(dangerStartAngle)
      .endAngle(ARC_END_RAD).cornerRadius(4);

    parent.append('path')
      .attr('d', dangerTrackArc() ?? '').attr('fill', '#450a0a').attr('opacity', 0.6)
      .attr('transform', `translate(${cx},${cy})`);

    // 100% tick mark
    const tickAngle = dangerStartAngle;
    parent.append('line')
      .attr('x1', cx + (innerR - 4) * Math.sin(tickAngle))
      .attr('y1', cy - (innerR - 4) * Math.cos(tickAngle))
      .attr('x2', cx + (outerR + 4) * Math.sin(tickAngle))
      .attr('y2', cy - (outerR + 4) * Math.cos(tickAngle))
      .attr('stroke', '#fbbf24').attr('stroke-width', 2).attr('stroke-dasharray', '4,2');

    parent.append('text')
      .attr('x', cx + (outerR + 14) * Math.sin(tickAngle))
      .attr('y', cy - (outerR + 14) * Math.cos(tickAngle))
      .attr('text-anchor', 'middle').attr('fill', '#fbbf24')
      .attr('font-size', 9).attr('font-family', 'sans-serif').text('100%');
  }

  // Filled value arc
  const clampedUtil  = Math.min(cfg.utilization, maxUtil);
  const fillFraction = clampedUtil / maxUtil;
  const fillEndAngle = ARC_START_RAD + (ARC_TOTAL_DEG * Math.PI / 180) * fillFraction;
  const fillColor    = utilizationColor(cfg.utilization);

  const fillArcGen = d3.arc<void>()
    .innerRadius(innerR).outerRadius(outerR).startAngle(ARC_START_RAD).cornerRadius(4);

  const fillPath = parent.append('path')
    .attr('fill', fillColor)
    .attr('transform', `translate(${cx},${cy})`);

  if (animate) {
    fillPath
      .attr('d', fillArcGen.endAngle(ARC_START_RAD)() ?? '')
      .transition().duration(1200).ease(d3.easeCubicOut)
      .attrTween('d', () => {
        const interp = d3.interpolate(ARC_START_RAD, fillEndAngle);
        return (t: number) => fillArcGen.endAngle(interp(t))() ?? '';
      });
  } else {
    fillPath.attr('d', fillArcGen.endAngle(fillEndAngle)() ?? '');
  }

  // Centre text — large value
  parent.append('text')
    .attr('x', cx).attr('y', cy - outerR * 0.08)
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
    .attr('fill', fillColor)
    .attr('font-size', outerR * 0.28).attr('font-weight', 700)
    .attr('font-family', 'sans-serif')
    .text(cfg.centreTopLine);

  // Centre text — sub-label
  parent.append('text')
    .attr('x', cx).attr('y', cy + outerR * 0.22)
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
    .attr('fill', '#94a3b8')
    .attr('font-size', outerR * 0.13).attr('font-family', 'sans-serif')
    .text(cfg.centreBottomLine);

  // Label below arc
  parent.append('text')
    .attr('x', cx).attr('y', cy + outerR + 16)
    .attr('text-anchor', 'middle').attr('fill', '#cbd5e1')
    .attr('font-size', Math.max(outerR * 0.14, 10)).attr('font-family', 'sans-serif')
    .text(cfg.label);

  // PAUSED badge
  if (cfg.paused) {
    const bw = outerR * 0.72, bh = outerR * 0.22;
    const bx = cx - bw / 2, by = cy + outerR * 0.44;
    parent.append('rect')
      .attr('x', bx).attr('y', by).attr('width', bw).attr('height', bh)
      .attr('rx', 4).attr('fill', '#78350f').attr('stroke', '#f59e0b').attr('stroke-width', 1);
    parent.append('text')
      .attr('x', cx).attr('y', by + bh / 2)
      .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
      .attr('fill', '#fbbf24').attr('font-size', bh * 0.55).attr('font-weight', 700)
      .attr('font-family', 'sans-serif').attr('letter-spacing', 2).text('PAUSED');
  }
}

export class GridStress {
  private readonly containerId: string;
  private svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, unknown> | null = null;
  private readonly dominionCapacityGW = 22;
  private readonly pipelineGW = 47;

  constructor(containerId: string) {
    this.containerId = containerId;
  }

  init(): void {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    container.innerHTML = '';

    const totalW = container.clientWidth || 900;
    const totalH = 520;

    this.svg = d3.select<HTMLElement, unknown>(`#${this.containerId}`)
      .append('svg')
      .attr('viewBox', `0 0 ${totalW} ${totalH}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .style('width', '100%')
      .style('height', `${totalH}px`);

    this._render(this.pipelineGW, true);
  }

  update(capacityGW: number): void {
    if (!this.svg) return;
    this.svg.select('.gauges-root').remove();
    this._render(capacityGW, true);
  }

  private _render(currentPipelineGW: number, animate: boolean): void {
    if (!this.svg) return;
    const svgNode = this.svg.node();
    if (!svgNode) return;

    const totalW = svgNode.viewBox.baseVal.width;
    const totalH = svgNode.viewBox.baseVal.height;
    const root = this.svg.append('g').attr('class', 'gauges-root');

    // Title
    root.append('text')
      .attr('x', totalW / 2).attr('y', 28).attr('text-anchor', 'middle')
      .attr('fill', '#f1f5f9').attr('font-size', 15).attr('font-weight', 700)
      .attr('font-family', 'sans-serif').attr('letter-spacing', 1)
      .text('GRID STRESS DASHBOARD — NORTHERN VIRGINIA');

    root.append('text')
      .attr('x', totalW / 2).attr('y', 46).attr('text-anchor', 'middle')
      .attr('fill', '#64748b').attr('font-size', 11).attr('font-family', 'sans-serif')
      .text('Dominion Energy service territory · Substation utilization · Queue capacity');

    // Central gauge — pipeline vs. capacity
    const centralUtil    = currentPipelineGW / this.dominionCapacityGW;
    const centralMaxUtil = 2.2;
    const centralR       = 140;
    const centralInner   = 96;
    const centralCx      = totalW / 2;
    const centralCy      = totalH * 0.45;

    const centralCfg: GaugeConfig = {
      id:               'central',
      label:            'Pipeline vs. Dominion Generation Capacity',
      utilization:      Math.min(centralUtil, centralMaxUtil),
      maxUtil:          centralMaxUtil,
      centreTopLine:    `${Math.round(centralUtil * 100)}%`,
      centreBottomLine: `${currentPipelineGW} GW of ${this.dominionCapacityGW} GW`,
    };

    renderGauge(root, centralCfg,
      { outerR: centralR, innerR: centralInner, cx: centralCx, cy: centralCy }, animate);

    root.append('text')
      .attr('x', centralCx).attr('y', centralCy + centralR + 36)
      .attr('text-anchor', 'middle').attr('fill', '#64748b')
      .attr('font-size', 11).attr('font-family', 'sans-serif')
      .text('47 GW contracted pipeline · 22 GW available generation');

    // Three satellite gauges
    const smallR     = 72;
    const smallInner = 50;
    const smallY     = totalH * 0.84;
    const spread     = totalW / 4;

    const smallGauges: GaugeConfig[] = [
      { id: 'loudoun', label: 'Loudoun County Substations',
        utilization: 0.85, centreTopLine: '85%', centreBottomLine: 'utilized' },
      { id: 'pw', label: 'Prince William County',
        utilization: 0.60, centreTopLine: '60%', centreBottomLine: 'utilized' },
      { id: 'e-loudoun', label: 'Eastern Loudoun',
        utilization: 1.0, paused: true, centreTopLine: '100%', centreBottomLine: 'capacity' },
    ];

    smallGauges.forEach((cfg, i) => {
      renderGauge(root, cfg,
        { outerR: smallR, innerR: smallInner, cx: spread * (i + 1), cy: smallY }, animate);
    });

    // Legend
    const legendItems = [
      { color: COLOR_GREEN, label: 'Safe (< 75%)' },
      { color: COLOR_AMBER, label: 'Warning (75–99%)' },
      { color: COLOR_RED,   label: 'Danger (≥ 100%)' },
    ];
    const legendG = root.append('g')
      .attr('transform', `translate(${totalW - 180}, ${totalH - 74})`);
    legendItems.forEach((item, i) => {
      legendG.append('rect')
        .attr('x', 0).attr('y', i * 20).attr('width', 12).attr('height', 12)
        .attr('rx', 2).attr('fill', item.color);
      legendG.append('text')
        .attr('x', 18).attr('y', i * 20 + 10)
        .attr('fill', '#94a3b8').attr('font-size', 11).attr('font-family', 'sans-serif')
        .text(item.label);
    });
  }
}
