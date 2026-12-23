export const MAX_FOOD = 24;
const SENSE_RADIUS = 260;
const EAT_RADIUS = 14;
const LIFETIME = 240; // simulation steps, about 8 seconds

export const dropFood = (food, x, y, height) => {
  for (let i = 0; i < 4; i++) {
    if (food.length >= MAX_FOOD) food.shift();
    food.push({
      x: x + (Math.random() - 0.5) * 36,
      // keep crumbs inside the band the fish can swim in
      y: Math.max(52, Math.min(height - 52, y + (Math.random() - 0.5) * 24)),
      life: LIFETIME,
    });
  }
};

export const ageFood = (food) => {
  for (let i = food.length - 1; i >= 0; i--) {
    if (--food[i].life <= 0) food.splice(i, 1);
  }
};

// Steers a fish to the nearest crumb. Returns true while it is feeding.
export const seekFood = (fish, food, onEat) => {
  let best = -1;
  let bestDist = SENSE_RADIUS;
  for (let i = 0; i < food.length; i++) {
    const d = Math.hypot(food[i].x - fish.x, food[i].y - fish.y);
    if (d < bestDist) {
      best = i;
      bestDist = d;
    }
  }
  if (best < 0) return false;

  const crumb = food[best];
  fish.glow = 1;
  if (bestDist < EAT_RADIUS) {
    food.splice(best, 1);
    onEat(crumb.x, crumb.y);
    return true;
  }
  fish.vx += (((crumb.x - fish.x) / bestDist) * 1.3 - fish.vx) * 0.08;
  fish.vy += (((crumb.y - fish.y) / bestDist) * 1.0 - fish.vy) * 0.08;
  return true;
};

export const scareFish = (fishes, x, y) => {
  for (const fish of fishes) {
    const dx = fish.x - x;
    const dy = fish.y - y;
    const d = Math.hypot(dx, dy);
    if (fish.isJumping || d === 0 || d > 90) continue;
    fish.vx = (dx / d) * 2;
    fish.vy = (dy / d) * 1.2;
    fish.scare = 20;
  }
};