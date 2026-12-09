import { CLIMB } from '../content/site.js';

/* Which moment of the day (f: 0 dawn … 2 noon … 4 golden hour … 5 dusk … 7 night) the sky shows at each
   scroll position. Every section of the climb (CLIMB in content/site.js) holds its own moment; in between,
   the sky blends. Day for the first sections, then the climb passes through golden hour and dusk into the night. */
export function skyAnchors() {
  const vh = innerHeight;
  const A = [];
  for (const s of CLIMB) {
    const el = document.getElementById(s.id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + scrollY;
    A.push([top, s.sky]);
    const end = top + el.offsetHeight - vh;
    if (end > top + 4) A.push([end, s.skyEnd ?? s.sky]); // a tall section keeps its sky to the end
  }
  return A.sort((a, b) => a[0] - b[0]);
}
export function skyF(A, y) {
  if (!A.length || y <= A[0][0]) return A[0]?.[1] ?? 0;
  for (let i = 0; i < A.length - 1; i++) {
    const [y0, f0] = A[i];
    const [y1, f1] = A[i + 1];
    if (y <= y1) return y1 === y0 ? f1 : f0 + ((f1 - f0) * (y - y0)) / (y1 - y0);
  }
  return A[A.length - 1][1];
}
