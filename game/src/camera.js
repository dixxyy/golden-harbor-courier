export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.zoom = 1;
    this.targetZoom = 1;
    this.lookAheadX = 0;
    this.lookAheadY = 0;
  }

  update(target, input, speed = 0) {
    // Look ahead based on movement
    let dx = 0, dy = 0;
    if (input.isPressed('KeyW')) dy -= 1;
    if (input.isPressed('KeyS')) dy += 1;
    if (input.isPressed('KeyA')) dx -= 1;
    if (input.isPressed('KeyD')) dx += 1;

    const lookDist = 150 + speed * 10;
    this.lookAheadX += (dx * lookDist - this.lookAheadX) * 0.05;
    this.lookAheadY += (dy * lookDist - this.lookAheadY) * 0.05;

    this.targetX = target.x + this.lookAheadX;
    this.targetY = target.y + this.lookAheadY;

    // Smooth follow
    this.x += (this.targetX - this.x) * 0.1;
    this.y += (this.targetY - this.y) * 0.1;

    // Dynamic zoom based on speed
    this.targetZoom = 1.0 - Math.min(speed / 40, 0.3);
    this.zoom += (this.targetZoom - this.zoom) * 0.02;
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  restore(ctx) {
    ctx.restore();
  }

  isVisible(x, y, w, h) {
    // Simple viewport culling check
    const margin = 200;
    const viewW = (window.innerWidth / this.zoom) + margin;
    const viewH = (window.innerHeight / this.zoom) + margin;
    return x + w > this.x - viewW / 2 &&
           x - w < this.x + viewW / 2 &&
           y + h > this.y - viewH / 2 &&
           y - h < this.y + viewH / 2;
  }
}
