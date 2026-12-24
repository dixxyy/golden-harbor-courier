export class Particles {
  constructor() {
    this.particles = [];
  }

  add(x, y, type, options = {}) {
    this.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * (options.spread || 2),
      vy: (Math.random() - 0.5) * (options.spread || 2),
      life: options.life || 1.0,
      decay: options.decay || 0.02,
      size: options.size || 5,
      color: options.color || '#fff',
      type
    });
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  draw(ctx) {
    this.particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      if (p.type === 'smoke' || p.type === 'dust') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (2 - p.life), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'ripple') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + (1 - p.life) * 2), 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1.0;
  }
}
