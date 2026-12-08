/*
  투명 플라스틱 렌더링 도형 도구 (막대·판) — Ann Nguyen의 "CD Case"에서 가져와 고쳐 씀
  원본: https://github.com/annnguyentt/vibe-coding/tree/main/cd-case (by Ann Nguyen, @ann_nnng, made with TypingMind)
  작가 요청: 쓰거나 고쳐 쓰면 출처 링크를 남겨 주세요 → 사이트 히어로 Credits에도 표기함
  바꾼 점: 뒤 배경(흰 벽) 색을 사이트 배경색(PAGE)으로, 그림자 벽은 여러 물체용으로 새로 씀, 디스크 도형 도구 (막대·판)는 뺌
*/
import * as THREE from 'three';

export function arc(c, r, a0, a1, step = 1.2) {
  const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * r) / step));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
  }
  return out;
}

export function fillet(points, rad, closed) {
  const n = points.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const r = Array.isArray(rad) ? rad[i] : rad; // 2026-12-08: 꼭짓점마다 다른 둥글기 허용
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(p);
      continue;
    }
    const a = points[(i - 1 + n) % n];
    const b = points[(i + 1) % n];
    const da = norm2([a[0] - p[0], a[1] - p[1]]);
    const db = norm2([b[0] - p[0], b[1] - p[1]]);
    const cos = da[0] * db[0] + da[1] * db[1];
    const half = Math.acos(Math.max(-1, Math.min(1, cos))) / 2;
    if (half > Math.PI / 2 - 1e-3) {
      out.push(p);
      continue;
    }
    const cut = r / Math.tan(half);
    const bis = norm2([da[0] + db[0], da[1] + db[1]]);
    const c = [p[0] + bis[0] * (r / Math.sin(half)), p[1] + bis[1] * (r / Math.sin(half))];
    const s = [p[0] + da[0] * cut, p[1] + da[1] * cut];
    const e = [p[0] + db[0] * cut, p[1] + db[1] * cut];
    let a0 = Math.atan2(s[1] - c[1], s[0] - c[0]);
    let a1 = Math.atan2(e[1] - c[1], e[0] - c[0]);
    if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
    if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
    out.push(...arc(c, r, a0, a1, 0.8));
  }
  return out;
}

function norm2(v) {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
}

export function roundedSquare(half, r) {
  return fillet(
    [
      [half, -half],
      [half, half],
      [-half, half],
      [-half, -half],
    ],
    r,
    true,
  );
}

export function roundedRect(cx, cy, hw, hh, r) {
  return fillet(
    [
      [cx + hw, cy - hh],
      [cx + hw, cy + hh],
      [cx - hw, cy + hh],
      [cx - hw, cy - hh],
    ],
    r,
    true,
  );
}

export function circle(cx, cy, r, step = 1) {
  const n = Math.max(24, Math.ceil((2 * Math.PI * r) / step));
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

function profile({ hw, hh, rc }, seg = 6) {
  const pts = [];
  const nrm = [];
  const corners = [
    [hw - rc, hh - rc, 0],
    [-(hw - rc), hh - rc, Math.PI / 2],
    [-(hw - rc), -(hh - rc), Math.PI],
    [hw - rc, -(hh - rc), (3 * Math.PI) / 2],
  ];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      const p = [cx + rc * Math.cos(a), cy + rc * Math.sin(a)];
      const last = pts[pts.length - 1];
      if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 1e-6) continue;
      pts.push(p);
      nrm.push([Math.cos(a), Math.sin(a)]);
    }
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6) {
    pts.pop();
    nrm.pop();
  }
  return { pts, nrm };
}

export class RodBuilder {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.centre = [];
    this.side = [];
    this.size = [];
    this.cap = [];
    this.index = [];
  }

  vertex(p, n, c, s, size, cap) {
    this.pos.push(p[0], p[1], p[2]);
    this.nrm.push(n[0], n[1], n[2]);
    this.centre.push(c[0], c[1], c[2]);
    this.side.push(s[0], s[1], 0);
    this.size.push(size.hw, size.hh, size.rc);
    this.cap.push(cap);
    return this.pos.length / 3 - 1;
  }

  add(path, size, closed = false) {
    const { pts, nrm } = profile(size, size.seg ?? 6);
    const m = pts.length;
    const n = path.length;
    const zc = size.zc;
    const frames = [];
    for (let i = 0; i < n; i++) {
      const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const t = norm2([b[0] - a[0], b[1] - a[1]]);
      frames.push({ p: path[i], t, s: [-t[1], t[0]] });
    }
    const base = this.pos.length / 3;
    for (const f of frames) {
      const c = [f.p[0], f.p[1], zc];
      for (let j = 0; j < m; j++) {
        const [px, py] = pts[j];
        const [nx, ny] = nrm[j];
        this.vertex([c[0] + f.s[0] * px, c[1] + f.s[1] * px, zc + py], [f.s[0] * nx, f.s[1] * nx, ny], c, f.s, size, 0);
      }
    }
    const rings = closed ? n : n - 1;
    for (let i = 0; i < rings; i++) {
      const r0 = base + i * m;
      const r1 = base + ((i + 1) % n) * m;
      for (let j = 0; j < m; j++) {
        const j1 = (j + 1) % m;
        this.index.push(r0 + j, r0 + j1, r1 + j, r0 + j1, r1 + j1, r1 + j);
      }
    }
    if (!closed && size.ends === 'flat') {
      for (const [k, dir] of [
        [0, -1],
        [n - 1, 1],
      ]) {
        const f = frames[k];
        const c = [f.p[0], f.p[1], zc];
        const out = [f.t[0] * dir, f.t[1] * dir, 0];
        const mid = this.vertex(c, out, c, f.s, size, 1);
        const ring = [];
        for (let j = 0; j < m; j++) {
          const [px, py] = pts[j];
          ring.push(this.vertex([c[0] + f.s[0] * px, c[1] + f.s[1] * px, zc + py], out, c, f.s, size, 1));
        }
        for (let j = 0; j < m; j++) {
          const a = ring[j];
          const b = ring[(j + 1) % m];
          if (dir > 0) this.index.push(mid, a, b);
          else this.index.push(mid, b, a);
        }
      }
    } else if (!closed) {
      const dome = Math.min(size.hw, size.hh) * 0.8;
      const K = 5;
      for (const [k, dir] of [
        [0, -1],
        [n - 1, 1],
      ]) {
        const f = frames[k];
        const c = [f.p[0], f.p[1], zc];
        const ax = [f.t[0] * dir, f.t[1] * dir, 0];
        let prev = base + k * m;
        for (let r = 1; r <= K; r++) {
          const a = (r / K) * (Math.PI / 2);
          const sc = Math.cos(a);
          const off = Math.sin(a) * dome;
          const ring = this.pos.length / 3;
          for (let j = 0; j < m; j++) {
            const [px, py] = pts[j];
            const [nx, ny] = nrm[j];
            const radial = [f.s[0] * nx, f.s[1] * nx, ny];
            const nrmv = [
              radial[0] * sc * dome + ax[0] * Math.sin(a) * dome * 1.1,
              radial[1] * sc * dome + ax[1] * Math.sin(a) * dome * 1.1,
              radial[2] * sc * dome,
            ];
            const l = Math.hypot(...nrmv) || 1;
            this.vertex(
              [c[0] + f.s[0] * px * sc + ax[0] * off, c[1] + f.s[1] * px * sc + ax[1] * off, zc + py * sc],
              [nrmv[0] / l, nrmv[1] / l, nrmv[2] / l],
              c,
              f.s,
              size,
              0,
            );
          }
          for (let j = 0; j < m; j++) {
            const j1 = (j + 1) % m;
            if (dir > 0) this.index.push(prev + j, prev + j1, ring + j, prev + j1, ring + j1, ring + j);
            else this.index.push(prev + j, ring + j, prev + j1, prev + j1, ring + j, ring + j1);
          }
          prev = ring;
        }
      }
    }
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('aCentre', new THREE.Float32BufferAttribute(this.centre, 3));
    g.setAttribute('aSide', new THREE.Float32BufferAttribute(this.side, 3));
    g.setAttribute('aSize', new THREE.Float32BufferAttribute(this.size, 3));
    g.setAttribute('aCap', new THREE.Float32BufferAttribute(this.cap, 1));
    g.setIndex(this.index);
    g.computeBoundingSphere();
    return g;
  }
}

export function sheet(outline, z0, z1, holes = []) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const flat = new THREE.ShapeGeometry(shape, 1);
  const p = flat.attributes.position;
  const idx = flat.index.array;
  const pos = [];
  const nrm = [];
  const index = [];
  for (const [z, nz] of [
    [z1, 1],
    [z0, -1],
  ]) {
    const base = pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), z);
      nrm.push(0, 0, nz);
    }
    for (let i = 0; i < idx.length; i += 3) {
      if (nz > 0) index.push(base + idx[i], base + idx[i + 1], base + idx[i + 2]);
      else index.push(base + idx[i], base + idx[i + 2], base + idx[i + 1]);
    }
  }
  flat.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setIndex(index);
  g.setAttribute('aThick', new THREE.Float32BufferAttribute(new Array(pos.length / 3).fill(z1 - z0), 1));
  g.computeBoundingSphere();
  return g;
}

export function mergeSheets(list) {
  const pos = [];
  const nrm = [];
  const thick = [];
  const index = [];
  for (const g of list) {
    const base = pos.length / 3;
    pos.push(...g.attributes.position.array);
    nrm.push(...g.attributes.normal.array);
    thick.push(...g.attributes.aThick.array);
    for (const i of g.index.array) index.push(base + i);
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('aThick', new THREE.Float32BufferAttribute(thick, 1));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

