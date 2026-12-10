import { BRANCH_COLORS, CHILDREN_MAP, CLASS_MAP } from '../data/classes.js';

export const BRANCH_ICONS = { novice: '◆', warrior: '⚔', rogue: '✦', archer: '➶', mage: '✧' };
export const ATLAS_BRANCHES = ['warrior', 'archer', 'mage', 'rogue'];
export const MAX_ZOOM = 18;
const TIERS_X = [.035, .14, .255, .36, .46, .56, .65, .735, .81, .875, .938];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const PRESTIGE_COLORS = { 1: '#ffd078', 2: '#ffe1a3' };

const STARS = Array.from({ length: 380 }, (_, i) => ({
  x: (i * .61803398875) % 1,
  y: (i * .75487766624) % 1,
  depth: .18 + (i % 7) * .075,
  size: i % 13 === 0 ? 1.65 : .7,
}));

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
    this.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    this.nodes = layoutTree();
    this.byId = new Map(this.nodes.map(node => [node.id, node]));
    this.hits = [];
    this.fit();
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(canvas);
    this.resize.observe(overview);

    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.drag) return;
      this.flight = null;
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, cx: this.cx, cy: this.cy, moved: false };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!this.drag) {
        const hovered = this.hit(event)?.id;
        canvas.style.cursor = hovered ? 'pointer' : '';
        if (hovered !== this.hovered) {
          this.hovered = hovered;
          this.schedule();
        }
        return;
      }
      if (this.drag.id !== event.pointerId) return;
      const dx = event.clientX - this.drag.x;
      const dy = event.clientY - this.drag.y;
      if (!this.drag.moved && Math.hypot(dx, dy) < 5) return;
      this.drag.moved = true;
      const rect = canvas.getBoundingClientRect();
      this.center(this.drag.cx - dx / (rect.width * this.zoom), this.drag.cy - dy / (rect.height * this.zoom));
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
    canvas.addEventListener('pointerleave', () => {
      this.hovered = null;
      this.schedule();
    });
    canvas.addEventListener('wheel', event => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - .5;
      const py = (event.clientY - rect.top) / rect.height - .5;
      const { zoom: before, x, y } = this.target();
      const next = clamp(before * Math.exp(-event.deltaY * (event.deltaMode ? .035 : .0016)), 1, MAX_ZOOM);
      this.moveTo(next, x + px * (1 / before - 1 / next), y + py * (1 / before - 1 / next), 190);
    }, { passive: false });
    overview.addEventListener('click', event => {
      const rect = overview.getBoundingClientRect();
      this.moveTo(Math.max(this.target().zoom, 3), (event.clientX - rect.left) / rect.width,
        (event.clientY - rect.top) / rect.height, 340);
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

  fit(animated = false) {
    this.hovered = null;
    this.moveTo(1, .5, .5, animated ? 360 : 0);
  }

  target() {
    return this.flight?.to ?? { zoom: this.zoom, x: this.cx, y: this.cy };
  }

  setZoom(value, animated = true) {
    const { x, y } = this.target();
    this.moveTo(value, x, y, animated ? 240 : 0);
  }

  moveTo(zoom, x, y, duration) {
    zoom = clamp(zoom, 1, MAX_ZOOM);
    const margin = .5 / zoom;
    x = clamp(x, margin, 1 - margin);
    y = clamp(y, margin, 1 - margin);
    if (!duration || this.reduceMotion.matches || (zoom === this.zoom && x === this.cx && y === this.cy)) {
      this.flight = null;
      this.zoom = zoom;
      this.center(x, y);
      this.onZoom(zoom);
      return;
    }
    this.flight = {
      from: { zoom: this.zoom, x: this.cx, y: this.cy }, to: { zoom, x, y },
      duration, start: performance.now(),
    };
    this.schedule();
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
    const zoom = Math.max(this.target().zoom, node.cls.depth > 2 ? 5 : 2);
    this.moveTo(zoom, node.x, node.y, 410);
  }

  hit(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) * this.canvas.clientWidth / rect.width;
    const y = (event.clientY - rect.top) * this.canvas.clientHeight / rect.height;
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
    this.frame = requestAnimationFrame(now => {
      this.frame = null;
      if (this.flight) {
        const { from, to, start, duration } = this.flight;
        const t = clamp((now - start) / duration, 0, 1);
        const ease = 1 - (1 - t) ** 3;
        this.zoom = t === 1 ? to.zoom : from.zoom * (to.zoom / from.zoom) ** ease;
        const margin = .5 / this.zoom;
        this.cx = clamp(from.x + (to.x - from.x) * ease, margin, 1 - margin);
        this.cy = clamp(from.y + (to.y - from.y) * ease, margin, 1 - margin);
        this.onZoom(this.zoom);
        if (t < 1) this.schedule();
        else this.flight = null;
      }
      if (this.data) this.draw();
    });
  }

  draw() {
    const { visible, context, selected, current, path, available, opened } = this.data;
    const activePath = new Set(path);
    const activeParents = new Map(path.slice(1).map((id, index) => [id, path[index]]));
    const canvas = this.canvas;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ctx = this.context(canvas);
    this.drawStars(ctx, w, h);
    const sx = w * this.zoom;
    const sy = h * this.zoom;
    const px = node => (node.x - this.cx) * sx + w / 2;
    const py = node => (node.y - this.cy) * sy + h / 2;
    const edges = new Map();
    const highlight = new Path2D();
    const prestige = new Path2D();
    const zoomDetail = Math.log2(this.zoom);
    const near = 55;
    const sparse = visible.size > 280 && this.zoom < 3;
    const crowded = new Map();
    for (const node of this.nodes) {
      const { id, parent, color } = node;
      if (!parent || !visible.has(id) || !visible.has(parent.id)) continue;
      const strong = activeParents.get(id) === parent.id;
      const [x0, y0, x1, y1] = [px(parent), py(parent), px(node), py(node)];
      if (Math.max(x0, x1) < -near || Math.min(x0, x1) > w + near ||
          Math.max(y0, y1) < -near || Math.min(y0, y1) > h + near) continue;
      if (!strong && visible.size > 280) {
        const key = Math.floor(x1 / 8) + ',' + Math.floor(y1 / 6);
        const count = crowded.get(key) ?? 0;
        if (count >= 2) continue;
        crowded.set(key, count + 1);
      }
      const path = strong ? highlight : (edges.get(color) ?? new Path2D());
      const mid = (x0 + x1) / 2;
      path.moveTo(x0, y0);
      path.bezierCurveTo(mid, y0, mid, y1, x1, y1);
      if (!strong) edges.set(color, path);
    }
    const connect = (line, source, target) => {
      const x0 = px(source);
      const x1 = px(target);
      const mid = (x0 + x1) / 2;
      line.moveTo(x0, py(source));
      line.bezierCurveTo(mid, py(source), mid, py(target), x1, py(target));
    };
    for (const [id, sourceId] of activeParents) {
      const step = this.byId.get(id);
      if (step.parent?.id !== sourceId) connect(highlight, this.byId.get(sourceId), step);
    }
    const target = this.byId.get(selected);
    for (const sourceId of target?.cls.requires ?? []) {
      const source = this.byId.get(sourceId);
      if (source && activeParents.get(selected) !== sourceId) connect(prestige, source, target);
    }
    ctx.lineWidth = .55 + zoomDetail * .23;
    ctx.globalAlpha = .45;
    for (const [color, path] of edges) {
      ctx.strokeStyle = color;
      ctx.stroke(path);
    }
    ctx.globalAlpha = .84;
    ctx.lineWidth = 1.6 + zoomDetail * .26;
    ctx.strokeStyle = '#ffcb82';
    ctx.shadowColor = '#df864e';
    ctx.shadowBlur = 6;
    ctx.stroke(highlight);
    ctx.strokeStyle = '#efb1ff';
    ctx.shadowColor = '#bf66df';
    ctx.setLineDash([4, 6]);
    ctx.stroke(prestige);
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    this.hits = [];
    const prominent = [];
    const nearby = [];
    const prerequisites = new Set(target?.cls.requires);
    for (const node of this.nodes) {
      if (!visible.has(node.id)) continue;
      const x = px(node);
      const y = py(node);
      if (x < -near || x > w + near || y < -near || y > h + near) continue;
      if (node.cls.depth < 3 || node.id === selected || node.id === current || node.id === this.hovered ||
          available.has(node.id) || activePath.has(node.id) || node.cls.prestige || opened.has(node.id) || prerequisites.has(node.id)) {
        prominent.push({ node, x, y });
        continue;
      }
      if (sparse && node.cls.depth > 7 && node.sample > .51 * this.zoom) continue;
      if (this.zoom > 2.6) nearby.push({ node, x, y });
      const radius = (node.cls.depth < 6 ? 1.65 : .7 + node.sample * .5) + zoomDetail * 1.12;
      ctx.globalAlpha = context.has(node.id) ? .34 : node.cls.depth < 5 ? .95 : .27 + node.sample * .54;
      ctx.fillStyle = node.color;
      if (this.zoom > 1.25 || node.cls.depth < 5) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      this.hits.push({ id: node.id, x, y, radius: radius + 5 });
    }
    // У каждого крупного узла оставляем место для кольца и интерактивной области.
    const spacing = 26 + zoomDetail * 5;
    const cells = new Map();
    const cellKey = (x, y) => Math.floor(x / spacing) + ',' + Math.floor(y / spacing);
    for (const marker of prominent) cells.set(cellKey(marker.x, marker.y), marker);
    for (const marker of nearby) {
      const key = cellKey(marker.x, marker.y);
      if (cells.has(key)) continue;
      cells.set(key, marker);
      prominent.push(marker);
    }

    const labels = [];
    const priority = id => id === selected ? 3 : id === this.hovered || id === current ? 2 : 1;
    prominent.sort((a, b) => priority(a.node.id) - priority(b.node.id));
    for (const { node, x, y } of prominent) {
      const special = node.id === selected || node.id === current;
      const hovered = node.id === this.hovered;
      const major = special || node.cls.depth < 2 || hovered;
      const color = PRESTIGE_COLORS[node.cls.prestige] ?? (special ? '#ffd18a' : prerequisites.has(node.id) ? '#efb1ff' : node.color);
      const radius = (major ? 16 : node.cls.prestige ? 11 : 7) + zoomDetail * (major ? 2.8 : 2);
      const known = node.id !== current && opened.has(node.id);
      this.medallion(ctx, node, x, y, radius, color, special || hovered, context.has(node.id) && !major, known);
      if (major || known || prerequisites.has(node.id) || (this.zoom >= 4 && (activePath.has(node.id) || node.cls.prestige))) {
        labels.push({ node, x, y, radius, color });
      }
      this.hits.unshift({ id: node.id, x, y, radius: radius + 6 });
    }
    const occupied = [];
    ctx.globalAlpha = 1;
    for (const { node, x, y, radius, color } of labels.reverse()) {
      this.label(ctx, node.cls.name, x, y, radius, color, w, h, occupied);
    }
    this.drawOverview(visible, selected, opened);
  }

  drawStars(ctx, w, h) {
    ctx.fillStyle = '#b7cde5';
    for (const star of STARS) {
      const scale = 1 + (this.zoom - 1) * star.depth;
      const x = ((star.x - this.cx) * scale + .5) * w;
      const y = ((star.y - this.cy) * scale + .5) * h;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const size = star.size * (1 + Math.log2(scale) * .28);
      ctx.globalAlpha = .20 + star.depth * .48;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
  }

  medallion(ctx, node, x, y, radius, color, focused, muted, known) {
    const { prestige } = node.cls;
    ctx.globalAlpha = muted ? .46 : 1;
    ctx.fillStyle = prestige ? '#382014' : '#170f1d';
    ctx.strokeStyle = color;
    ctx.lineWidth = focused || prestige ? 1.8 : 1;
    ctx.shadowColor = color;
    ctx.shadowBlur = focused || prestige ? 16 : 6;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (prestige) {
      ctx.beginPath();
      ctx.moveTo(x, y - radius - 5);
      ctx.lineTo(x + radius + 5, y);
      ctx.lineTo(x, y + radius + 5);
      ctx.lineTo(x - radius - 5, y);
      ctx.closePath();
      ctx.lineWidth = prestige > 1 ? 1.6 : .9;
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(radius * 1.1) + 'px Georgia, serif';
    ctx.fillText(prestige > 1 ? '❖' : prestige ? '✦' : BRANCH_ICONS[node.cls.branch] ?? '◆', x, y + 1);
    if (known) {
      const offset = radius * .78;
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#172d23';
      ctx.strokeStyle = '#b7e5a1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + offset, y - offset, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c9f3ad';
      ctx.font = 'bold 8px system-ui, sans-serif';
      ctx.fillText('✓', x + offset, y - offset + .25);
    }
  }

  label(ctx, text, x, y, radius, color, viewWidth, viewHeight, occupied) {
    ctx.font = 'bold ' + (this.zoom >= 3 ? 15 : 13) + 'px Georgia, serif';
    const width = Math.min(ctx.measureText(text).width + 20, viewWidth * .66);
    const left = clamp(x + radius + 5, 3, viewWidth - width - 3);
    const top = clamp(left < x + radius ? y + radius + 4 : y - 12, 3, viewHeight - 27);
    if (occupied.some(box => left < box.right + 4 && left + width > box.left - 4 &&
      top < box.bottom + 5 && top + 24 > box.top - 5)) return;
    occupied.push({ left, right: left + width, top, bottom: top + 24 });
    ctx.fillStyle = '#211019ef';
    ctx.beginPath();
    ctx.roundRect(left, top, width, 24, 5);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = .8;
    ctx.stroke();
    ctx.fillStyle = '#fbe5c1';
    ctx.textAlign = 'left';
    ctx.fillText(text, left + 10, top + 12, width - 20);
  }

  drawOverview(visible, selected, opened) {
    const overview = this.overview;
    const w = overview.clientWidth;
    const h = overview.clientHeight;
    if (!w || !h) return;
    const ctx = this.context(overview);
    for (const node of this.nodes) {
      if (!visible.has(node.id)) continue;
      const known = opened.has(node.id);
      ctx.globalAlpha = node.id === selected || known || node.cls.depth < 4 ? .88 : .43;
      ctx.fillStyle = node.id === selected ? '#ffda8c' : known ? '#c9f3ad' : PRESTIGE_COLORS[node.cls.prestige] ?? node.color;
      const size = node.cls.prestige || known ? 2.5 : 1.5;
      ctx.fillRect(node.x * w, node.y * h, size, size);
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
