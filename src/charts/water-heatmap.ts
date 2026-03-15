import * as d3 from 'd3';
import type { WaterDataPoint } from '../types';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const YEARS  = [2023, 2024];
const CELL_W = 60;
const CELL_H = 50;
const MARGIN = { top: 60, right: 30, bottom: 140, left: 60 };

function parseMonthKey(month: string): { year: number; monthIdx: number } | null {
  const isoMatch = /^(\d{4})-(\d{2})/.exec(month);
  if (isoMatch) return { year: +isoMatch[1], monthIdx: +isoMatch[2] - 1 };
  const parts = month.split(/[\s-]+/);
  if (parts.length === 2) {
    const mIdx = MONTHS.findIndex((m) => parts[0].startsWith(m));
    if (mIdx !== -1 && /^\d{4}$/.test(parts[1])) return { year: +parts[1], monthIdx: mIdx };
    const mIdx2 = MONTHS.findIndex((m) => parts[1].startsWith(m));
    if (mIdx2 !== -1 && /^\d{4}$/.test(parts[0])) return { year: +parts[0], monthIdx: mIdx2 };
  }
  return null;
}

export class WaterHeatmap {
  private readonly svgId: string;

  constructor(svgId: string) {
    this.svgId = svgId;
  }

  init(data: WaterDataPoint[]): void {
    const svgEl = document.getElementById(this.svgId) as SVGSVGElement | null;
    const container = svgEl?.parentElement;
    if (!container) return;

    const validData = (data ?? []).filter((d) => d != null);

    // Build lookup: "year-monthIdx" → data point
    const lookup = new Map<string, WaterDataPoint>();
    for (const d of validData) {
      const parsed = parseMonthKey(d.month);
      if (parsed) lookup.set(`${parsed.year}-${parsed.monthIdx}`, d);
    }

    // Color scale
    const shareValues = validData
      .map((d) => d.dc_share_consumptive_pct)
      .filter((v) => v != null && !isNaN(v));

    const colorScale = d3.scaleSequential<string>()
      .domain([d3.min(shareValues) ?? 0, d3.max(shareValues) ?? 15])
      .interpolator(d3.interpolateRgb('#bfdbfe', '#991b1b'));

    // Dimensions
    const gridW  = MONTHS.length * CELL_W;
    const gridH  = YEARS.length * CELL_H;
    const miniH  = 80;
    const miniGap = 30;
    const totalW = MARGIN.left + gridW + MARGIN.right;
    const totalH = MARGIN.top + gridH + miniGap + miniH + MARGIN.bottom;

    const svg = d3.select<SVGSVGElement, unknown>(`#${this.svgId}`)
      .attr('viewBox', `0 0 ${totalW} ${totalH}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .style('width', '100%')
      .style('height', `${totalH}px`);

    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

    // Body-level tooltip
    const tooltip = d3.select('body')
      .append('div')
      .attr('class', 'water-tooltip-body')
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

    // Month headers
    g.selectAll('.month-label').data(MONTHS).join('text')
      .attr('class', 'month-label')
      .attr('x', (_, i) => i * CELL_W + CELL_W / 2)
      .attr('y', -10)
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8').attr('font-size', 11)
      .text((d) => d);

    // Year labels
    g.selectAll('.year-label').data(YEARS).join('text')
      .attr('class', 'year-label')
      .attr('x', -10)
      .attr('y', (_, i) => i * CELL_H + CELL_H / 2)
      .attr('text-anchor', 'end').attr('dominant-baseline', 'middle')
      .attr('fill', '#94a3b8').attr('font-size', 11)
      .text((d) => d);

    // Cells
    type CellDatum = { year: number; monthIdx: number; dp: WaterDataPoint | null };
    const cellData: CellDatum[] = [];
    for (const year of YEARS)
      for (let m = 0; m < 12; m++)
        cellData.push({ year, monthIdx: m, dp: lookup.get(`${year}-${m}`) ?? null });

    const cells = g.selectAll<SVGGElement, CellDatum>('.heatmap-cell')
      .data(cellData).join('g')
      .attr('class', 'heatmap-cell')
      .attr('transform', (d) =>
        `translate(${d.monthIdx * CELL_W},${YEARS.indexOf(d.year) * CELL_H})`
      );

    cells.append('rect')
      .attr('width', CELL_W - 2).attr('height', CELL_H - 2).attr('rx', 3)
      .attr('fill', (d) =>
        d.dp == null || isNaN(d.dp.dc_share_consumptive_pct)
          ? '#1e293b'
          : colorScale(d.dp.dc_share_consumptive_pct)
      )
      .attr('stroke', '#0f172a').attr('stroke-width', 1)
      .on('mouseover', function (event: MouseEvent, d: CellDatum) {
        if (!d.dp) return;
        tooltip.style('opacity', '1').html(
          `<strong>${MONTHS[d.monthIdx]} ${d.year}</strong><br/>
           DC water: ${d3.format('.1f')(d.dp.dc_water_mgd)} MGD<br/>
           Potomac flow: ${d3.format(',.0f')(d.dp.potomac_flow_mgd)} MGD<br/>
           DC share: ${d3.format('.1f')(d.dp.dc_share_consumptive_pct)}%`
        );
        tooltip.style('left', `${event.pageX + 12}px`).style('top', `${event.pageY - 28}px`);
        d3.select(this).attr('stroke', '#f1f5f9').attr('stroke-width', 2);
      })
      .on('mousemove', (event: MouseEvent) => {
        tooltip.style('left', `${event.pageX + 12}px`).style('top', `${event.pageY - 28}px`);
      })
      .on('mouseout', function () {
        tooltip.style('opacity', '0');
        d3.select(this).attr('stroke', '#0f172a').attr('stroke-width', 1);
      });

    // Value text
    cells.append('text')
      .attr('x', (CELL_W - 2) / 2).attr('y', (CELL_H - 2) / 2)
      .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
      .attr('fill', (d) =>
        d.dp == null ? '#475569' : d.dp.dc_share_consumptive_pct > 7 ? '#fff' : '#1e293b'
      )
      .attr('font-size', 10).attr('font-weight', 600).attr('pointer-events', 'none')
      .text((d) => {
        if (d.dp == null || isNaN(d.dp.dc_share_consumptive_pct)) return '—';
        return `${d3.format('.1f')(d.dp.dc_share_consumptive_pct)}%`;
      });

    // PEAK SUMMER annotations
    for (const year of YEARS) {
      for (const m of [6, 7]) {
        const dp = lookup.get(`${year}-${m}`);
        if (!dp) continue;
        g.append('text')
          .attr('x', m * CELL_W + (CELL_W - 2) / 2)
          .attr('y', YEARS.indexOf(year) * CELL_H - 5)
          .attr('text-anchor', 'middle')
          .attr('fill', '#fbbf24').attr('font-size', 8).attr('font-weight', 700)
          .text('PEAK');
      }
    }

    // Mini Potomac flow chart
    const miniTop = gridH + miniGap;
    g.append('text')
      .attr('x', 0).attr('y', miniTop - 10)
      .attr('fill', '#64748b').attr('font-size', 10)
      .text('Potomac River avg. flow (MGD) — lower flow coincides with peak DC stress');

    const flowByMonth = MONTHS.map((_, mIdx) => {
      const vals = YEARS
        .map((yr) => lookup.get(`${yr}-${mIdx}`)?.potomac_flow_mgd)
        .filter((v): v is number => v != null && !isNaN(v));
      return vals.length ? (d3.mean(vals) ?? null) : null;
    });

    const flowValues = flowByMonth.filter((v): v is number => v != null);
    const yFlow = d3.scaleLinear()
      .domain([d3.min(flowValues) ?? 0, d3.max(flowValues) ?? 1])
      .range([miniTop + miniH, miniTop]); // inverted: low flow → top

    const xFlow = d3.scaleLinear()
      .domain([0, 11])
      .range([CELL_W / 2, gridW - CELL_W / 2]);

    const lineData = flowByMonth.map((v, mIdx) => ({ mIdx, v: v ?? NaN }));

    const flowArea = d3.area<{ mIdx: number; v: number }>()
      .x((d) => xFlow(d.mIdx)).y0(miniTop + miniH).y1((d) => yFlow(d.v))
      .curve(d3.curveMonotoneX).defined((d) => !isNaN(d.v));

    const flowLine = d3.line<{ mIdx: number; v: number }>()
      .x((d) => xFlow(d.mIdx)).y((d) => yFlow(d.v))
      .curve(d3.curveMonotoneX).defined((d) => !isNaN(d.v));

    g.append('path')
      .datum(lineData).attr('d', flowArea)
      .attr('fill', '#0ea5e9').attr('opacity', 0.15);

    g.append('path')
      .datum(lineData).attr('d', flowLine)
      .attr('fill', 'none').attr('stroke', '#0ea5e9').attr('stroke-width', 2);

    g.selectAll('.flow-dot')
      .data(lineData.filter((d) => !isNaN(d.v)))
      .join('circle')
      .attr('cx', (d) => xFlow(d.mIdx)).attr('cy', (d) => yFlow(d.v))
      .attr('r', 3).attr('fill', '#0ea5e9').attr('stroke', '#0f172a').attr('stroke-width', 1);

    // Month ticks under flow chart
    g.selectAll('.flow-x-label').data(MONTHS).join('text')
      .attr('x', (_, i) => xFlow(i)).attr('y', miniTop + miniH + 14)
      .attr('text-anchor', 'middle').attr('fill', '#64748b').attr('font-size', 9)
      .text((d) => d);

    // Color legend
    const legendW = 200;
    const legendX = gridW - legendW;
    const legendY = miniTop + miniH + 32;
    const gradId = 'water-share-grad';
    const defs = svg.append('defs');
    const grad = defs.append('linearGradient').attr('id', gradId);
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#bfdbfe');
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#991b1b');
    const lgG = g.append('g').attr('transform', `translate(${legendX},${legendY})`);
    lgG.append('rect').attr('width', legendW).attr('height', 10).attr('rx', 3)
      .attr('fill', `url(#${gradId})`);
    lgG.append('text').attr('x', 0).attr('y', 24)
      .attr('fill', '#94a3b8').attr('font-size', 9)
      .text(`${d3.format('.0f')(shareValues.length ? (d3.min(shareValues) ?? 0) : 0)}% DC share`);
    lgG.append('text').attr('x', legendW).attr('y', 24).attr('text-anchor', 'end')
      .attr('fill', '#94a3b8').attr('font-size', 9)
      .text(`${d3.format('.0f')(shareValues.length ? (d3.max(shareValues) ?? 15) : 15)}% DC share`);

    // Chart title
    svg.append('text')
      .attr('x', MARGIN.left + gridW / 2).attr('y', 22)
      .attr('text-anchor', 'middle').attr('fill', '#1e293b')
      .attr('font-size', 13).attr('font-weight', 700)
      .text('Data Center Water Consumption — % of Potomac Basin Consumptive Use');
  }
}
