import * as d3 from 'd3';

export interface Annotation {
  x: number;
  y: number;
  text: string;
  dx?: number;
  dy?: number;
}

export function drawAnnotation(
  svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, undefined>,
  annotation: Annotation
): void {
  const g = svg.append('g').attr('class', 'annotation');

  const dx = annotation.dx ?? 30;
  const dy = annotation.dy ?? -20;

  // Line from point to label
  g.append('line')
    .attr('x1', annotation.x)
    .attr('y1', annotation.y)
    .attr('x2', annotation.x + dx)
    .attr('y2', annotation.y + dy)
    .attr('stroke', '#64748b')
    .attr('stroke-width', 1)
    .attr('stroke-dasharray', '3,2');

  // Circle at data point
  g.append('circle')
    .attr('cx', annotation.x)
    .attr('cy', annotation.y)
    .attr('r', 4)
    .attr('fill', '#dc2626')
    .attr('stroke', 'white')
    .attr('stroke-width', 1.5);

  // Label background
  const labelX = annotation.x + dx + 4;
  const labelY = annotation.y + dy;

  const textEl = g.append('text')
    .attr('x', labelX)
    .attr('y', labelY)
    .attr('font-size', '11px')
    .attr('fill', '#1e293b')
    .text(annotation.text);

  const bbox = (textEl.node() as SVGTextElement).getBBox();

  g.insert('rect', 'text')
    .attr('x', bbox.x - 4)
    .attr('y', bbox.y - 2)
    .attr('width', bbox.width + 8)
    .attr('height', bbox.height + 4)
    .attr('fill', 'white')
    .attr('rx', 3)
    .attr('opacity', 0.9);
}
