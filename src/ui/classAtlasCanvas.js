import { BRANCH_COLORS, CHILDREN_MAP, CLASS_MAP } from '../data/classes.js';

export const BRANCH_ICONS = { novice: '◆', warrior: '⚔', rogue: '✦', archer: '➶', mage: '✧' };
export const ATLAS_BRANCHES = ['warrior', 'archer', 'mage', 'rogue'];
export const MAX_ZOOM = 18;
const TIERS_X = [.035, .14, .255, .36, .46, .56, .65, .735, .81, .875, .938];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function layoutTree() {
  const weights = new Map();
  const nodes = [];
  function weight(id) {
    const children = CHILDREN_MAP.get(id);
    const total = children.reduce((sum, child) => sum + weight(child), 0) || 1;
    weights.set(id, total);
    return total;
  }
  function place(id, start, end, parent, branchCenter = .5) {
    const cls = CLASS_MAP.get(id);
    const seed = nodes.length;
    const spread = cls.depth > 1 ? Math.min(.058, .009 + cls.depth * .0049) : 0;
    const sample = Math.abs(Math.sin(seed * 71.53)) ** 2;
    const middle = (start + end) / 2;
    const wave = cls.depth > 1 ? Math.sin(middle * 46 + cls.depth * 1.18) * .022 * Math.min(1, cls.depth / 4) : 0;
    const scatter = cls.depth > 3 ? (sample - .5) * .021 : 0;
    const node = {
      id, cls, parent, sample,
      x: TIERS_X[cls.depth] + Math.sin(seed * 52.15) * spread,
      y: branchCenter + (middle - branchCenter) * .84 + wave + scatter,
      color: BRANCH_COLORS[cls.branch] ?? '#e9b875',
    };
    nodes.push(node);
    const children = id === 'novice'
      ? [...CHILDREN_MAP.get(id)].sort((a, b) => ATLAS_BRANCHES.indexOf(a) - ATLAS_BRANCHES.indexOf(b))
      : CHILDREN_MAP.get(id);
    let offset = start;
    for (const child of children) {
      const gap = id === 'novice' ? .027 : 0;
      const share = id === 'novice' ? 1 / children.length : weights.get(child) / weights.get(id);
      const next = offset + (end - start) * share;
      place(child, offset + gap, next - gap, node, id === 'novice' ? (offset + next) / 2 : branchCenter);
      offset = next;
    }
  }
  weight('novice');
  place('novice', .035, .965, null);
  return nodes;
}

export class ClassAtlasCanvas {
  constructor(canvas, overview, onSelect, onZoom) {
    this.canvas = canvas;
    this.overview = overview;
    this.onSelect = onSelect;
    this.onZoom = onZoom;
    this.nodes = layoutTree();
    this.byId = new Map(this.nodes.map(node => [node.id, node]));
    this.hits = [];
    this.fit();
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(canvas);
    this.resize.observe(overview);

    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.drag) return;
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, cx: this.cx, cy: this.cy, moved: false };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!this.drag) {
        canvas.style.cursor = this.hit(event) ? 'pointer' : '';
        return;
      }
      if (this.drag.id !== event.pointerId) return;
      const dx = event.clientX - this.drag.x;
      const dy = event.clientY - this.drag.y;
      if (!this.drag.moved && Math.hypot(dx, dy) < 5) return;
      this.drag.moved = true;
      this.center(this.drag.cx - dx / (canvas.clientWidth * this.zoom), this.drag.cy - dy / (canvas.clientHeight * this.zoom));
    });
    canvas.addEventListener('pointerup', event => {
      if (this.drag?.id !== event.pointerId) return;
      const id = this.drag.moved ? null : this.hit(event)?.id;
      this.drag = null;
      if (id) this.onSelect(id, event.pointerType);
    });
    canvas.addEventListener('lostpointercapture', event => {
      if (this.drag?.id === event.pointerId) this.drag = null;
    });
    canvas.addEventListener('wheel', event => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - .5;
      const py = (event.clientY - rect.top) / rect.height - .5;
      const before = this.zoom;
      const next = clamp(before * Math.exp(-event.deltaY * (event.deltaMode ? .035 : .0016)), 1, MAX_ZOOM);
      this.setZoom(next);
      this.center(this.cx + px * (1 / before - 1 / next), this.cy + py * (1 / before - 1 / next));
    }, { passive: false });
    overview.addEventListener('click', event => {
      const rect = overview.getBoundingClientRect();
      if (this.zoom === 1) this.setZoom(3);
      this.center((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
    });
  }

  destroy() {
    this.resize.disconnect();
    cancelAnimationFrame(this.frame);
  }

  setData(data) {
    this.data = data;
    this.schedule();
  }

  fit() {
    this.zoom = 1;
    this.center(.5, .5);
    this.onZoom(1);
  }

  setZoom(value) {
    this.zoom = clamp(value, 1, MAX_ZOOM);
    this.center(this.cx, this.cy);
    this.onZoom(this.zoom);
  }

  center(x, y) {
    const margin = .5 / this.zoom;
    this.cx = clamp(x, margin, 1 - margin);
    this.cy = clamp(y, margin, 1 - margin);
    this.schedule();
  }

  locate(id) {
    const node = this.byId.get(id);
    if (!node) return;
    if (node.cls.depth > 2) this.setZoom(Math.max(this.zoom, 4));
    this.center(node.x, node.y);
  }

  hit(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let best;
    let distance = Infinity;
    for (const hit of this.hits) {
      const d = Math.hypot(x - hit.x, y - hit.y);
      if (d <= hit.radius && d < distance) {
        best = hit;
        distance = d;
      }
    }
    return best;
  }

  schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      if (this.data) this.draw();
    });
  }

  draw() {
    const { visible, selected, current, activePath, available } = this.data;
    const canvas = this.canvas;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ctx = this.context(canvas);
    const sx = w * this.zoom;
    const sy = h * this.zoom;
    const px = node => (node.x - this.cx) * sx + w / 2;
    const py = node => (node.y - this.cy) * sy + h / 2;
    const edges = new Map();
    const distantEdges = new Map();
    const highlight = new Path2D();
    const prestige = new Path2D();
    const near = 55;
    const sparse = visible.size > 280 && this.zoom < 3;
    for (const node of this.nodes) {
      const { id, parent, color } = node;
      if (!parent || !visible.has(id) || !visible.has(parent.id)) continue;
      const strong = activePath.has(id);
      const distant = node.cls.depth > 5;
      if (sparse && distant && !strong && node.sample > .24 * this.zoom) continue;
      const [x0, y0, x1, y1] = [px(parent), py(parent), px(node), py(node)];
      if (Math.max(x0, x1) < -near || Math.min(x0, x1) > w + near ||
          Math.max(y0, y1) < -near || Math.min(y0, y1) > h + near) continue;
      const group = distant ? distantEdges : edges;
      const path = strong ? highlight : (group.get(color) ?? new Path2D());
      const mid = (x0 + x1) / 2;
      path.moveTo(x0, y0);
      path.bezierCurveTo(mid, y0, mid, y1, x1, y1);
      if (!strong) group.set(color, path);
    }
    const target = this.byId.get(selected);
    for (const sourceId of target?.cls.requires ?? []) {
      const source = this.byId.get(sourceId);
      if (!source || source === target.parent) continue;
      prestige.moveTo(px(source), py(source));
      prestige.lineTo(px(target), py(target));
    }
    ctx.lineWidth = .65;
    ctx.globalAlpha = .12;
    for (const [color, path] of distantEdges) {
      ctx.strokeStyle = color;
      ctx.stroke(path);
    }
    ctx.globalAlpha = .47;
    for (const [color, path] of edges) {
      ctx.strokeStyle = color;
      ctx.stroke(path);
    }
    ctx.globalAlpha = .84;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#ffcb82';
    ctx.stroke(highlight);
    ctx.setLineDash([3, 5]);
    ctx.stroke(prestige);
    ctx.setLineDash([]);

    this.hits = [];
    const prominent = [];
    for (const node of this.nodes) {
      if (!visible.has(node.id)) continue;
      const x = px(node);
      const y = py(node);
      if (x < -near || x > w + near || y < -near || y > h + near) continue;
      if (node.cls.depth < 3 || node.id === selected || node.id === current || available.has(node.id) ||
          activePath.has(node.id) || (node.cls.prestige && node.cls.depth < 5)) {
        prominent.push({ node, x, y });
        continue;
      }
      if (sparse && node.cls.depth > 7 && node.sample > .51 * this.zoom) continue;
      const radius = node.cls.depth < 6 ? 1.75 : .75 + node.sample * .5;
      ctx.globalAlpha = node.cls.depth < 5 ? .95 : .27 + node.sample * .54;
      ctx.fillStyle = node.color;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      this.hits.push({ id: node.id, x, y, radius: radius + 5 });
    }
    for (const { node, x, y } of prominent) {
      const special = node.id === selected || node.id === current;
      const major = special || node.cls.depth < 2;
      const color = special ? '#ffd18a' : node.color;
      const radius = major ? 16 : 7;
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#170f1d';
      ctx.strokeStyle = color;
      ctx.lineWidth = special ? 2 : 1;
      ctx.shadowColor = color;
      ctx.shadowBlur = major ? 15 : 5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = (major ? '17' : '9') + 'px Georgia, serif';
      ctx.fillText(node.cls.prestige ? '✦' : BRANCH_ICONS[node.cls.branch] ?? '◆', x, y + 1);
      if ((major && node.id !== 'novice') || node.id === selected) this.label(ctx, node.cls.name, x, y, radius, color, w);
      this.hits.push({ id: node.id, x, y, radius: radius + 5 });
    }
    this.drawOverview(visible, selected);
  }

  label(ctx, text, x, y, radius, color, viewWidth) {
    ctx.font = 'bold 13px Georgia, serif';
    const width = Math.min(ctx.measureText(text).width + 16, viewWidth * .6);
    const left = clamp(x + radius + 5, 3, viewWidth - width - 3);
    const top = left < x + radius ? y + radius + 4 : y - 11;
    ctx.fillStyle = '#1c101be8';
    ctx.fillRect(left, top, width, 22);
    ctx.strokeStyle = color;
    ctx.lineWidth = .55;
    ctx.strokeRect(left, top, width, 22);
    ctx.fillStyle = '#fbe5c1';
    ctx.textAlign = 'left';
    ctx.fillText(text, left + 8, top + 11, width - 16);
  }

  drawOverview(visible, selected) {
    const overview = this.overview;
    const w = overview.clientWidth;
    const h = overview.clientHeight;
    if (!w || !h) return;
    const ctx = this.context(overview);
    for (const node of this.nodes) {
      if (!visible.has(node.id)) continue;
      ctx.globalAlpha = node.id === selected || node.cls.depth < 4 ? .88 : .43;
      ctx.fillStyle = node.id === selected ? '#ffda8c' : node.color;
      ctx.fillRect(node.x * w, node.y * h, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffe0a2';
    const span = 1 / this.zoom;
    ctx.strokeRect((this.cx - span / 2) * w + .5, (this.cy - span / 2) * h + .5, span * w - 1, span * h - 1);
  }

  context(canvas) {
    const scale = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    return ctx;
  }
}
