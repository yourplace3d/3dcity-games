// Run in a test page, using the loaded Nuremberg geometry. A* finds a walkable
// path on a 2 m grid. Replay it with the game's own walking step (no passers-by).
export function walkToStop() {
  const { world, me } = game;
  const [x, y] = game.pos();
  const end = company.team.drive.active.drop.point;
  const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const start = [x, y],
    queue = [{ p: start, cost: 0, priority: 0 }],
    costs = new Map();
  const clear = (a, b) => {
    const n = Math.ceil(gap(a, b) / 0.45);
    for (let i = 1; i <= n; i++)
      if (!world.free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 0.41)) return false;
    return true;
  };
  let path;
  for (let tries = 0; queue.length && tries < 60000; tries++) {
    queue.sort((a, b) => b.priority - a.priority);
    const node = queue.pop(),
      { p, cost } = node;
    if (cost > costs.get(p.join())) continue;
    if (gap(p, end) < 5 && clear(p, end)) {
      path = [end];
      for (let n = node; n; n = n.prev) path.unshift(n.p);
      break;
    }
    for (const dx of [-2, 0, 2])
      for (const dy of [-2, 0, 2]) {
        if (!dx && !dy) continue;
        const q = [p[0] + dx, p[1] + dy],
          key = q.join(),
          next = cost + gap(p, q);
        if (next >= (costs.get(key) ?? Infinity) || !clear(p, q)) continue;
        costs.set(key, next);
        queue.push({ p: q, cost: next, priority: next + gap(q, end), prev: node });
      }
  }
  if (!path) throw new Error('No walkable test path');
  // Smooth the grid path by taking clear lines across open ground.
  let seconds = 0;
  const people = game.people;
  const before = { x: me.x, y: me.y, th: me.th, hp: me.hp, vx: me.vx, vy: me.vy };
  try {
    game.people = [];
    me.vx = me.vy = 0;
    for (let i = 0; i < path.length - 1; ) {
      let j = path.length - 1;
      while (j > i + 1 && !clear(path[i], path[j])) j--;
      const [u, v] = path[j];
      while (Math.hypot(u - me.x, v - me.y) > 0.025) {
        const d = Math.hypot(u - me.x, v - me.y),
          dt = Math.min(0.05, d / 6.2);
        game.walk({ moveX: (u - me.x) / d, moveY: (v - me.y) / d }, dt);
        seconds += dt;
        if (seconds > 360) throw new Error('Walk blocked');
      }
      i = j;
    }
    return { straight: gap(start, end), walkSeconds: seconds, walkMetres: seconds * 6.2 };
  } finally {
    game.people = people;
    Object.assign(me, before);
  }
}
