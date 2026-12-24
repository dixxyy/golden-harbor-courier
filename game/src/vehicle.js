import { CONFIG } from './config.js';
import { SFX } from './audio.js';

export class Vehicle {
  constructor(x, y, type = 'BUGGY') {
    this.x = x;
    this.y = y;
    this.type = type;
    this.config = CONFIG.VEHICLES[type];
    this.angle = 0;
    this.speed = 0;
    this.steering = 0;
    this.active = false;
    this.color = type === 'BUGGY' ? '#e74c3c' : type === 'PICKUP' ? '#27ae60' : '#f1c40f';
  }

  update(input, biomes, particles) {
    if (!this.active) {
      this.speed *= 0.92;
      return;
    }

    // Car-relative WASD driving controls (W accelerate, S brake/reverse, A turn left, D turn right)
    if (input.isPressed('KeyW') || input.isPressed('ArrowUp')) {
      this.speed += this.config.accel;
    }
    if (input.isPressed('KeyS') || input.isPressed('ArrowDown')) {
      this.speed -= this.config.accel;
    }

    // Lowered steering sensitivity (reduced by ~35% for steadier handling)
    const turnSpeed = 0.038 * (Math.abs(this.speed) / this.config.speed + 0.3);
    if (input.isPressed('KeyA') || input.isPressed('ArrowLeft')) {
      this.angle -= turnSpeed * Math.sign(this.speed !== 0 ? this.speed : 1);
    }
    if (input.isPressed('KeyD') || input.isPressed('ArrowRight')) {
      this.angle += turnSpeed * Math.sign(this.speed !== 0 ? this.speed : 1);
    }

    // Robust road & intersection detection (negative-safe modulo distance to road centerlines)
    const biome = biomes.getBiome(this.x, this.y);
    const roadSpacing = CONFIG.CHUNK_SIZE * 2;
    const rx = Math.abs(this.x % roadSpacing);
    const ry = Math.abs(this.y % roadSpacing);
    const dx = Math.min(rx, roadSpacing - rx);
    const dy = Math.min(ry, roadSpacing - ry);
    const roadMargin = (CONFIG.ROAD_WIDTH + 24) / 2 + 30; // 52 + 30 = 82 margin covering asphalt + sidewalks + intersections
    const isOnRoad = biome === 'TOWN' || dx <= roadMargin || dy <= roadMargin;

    const friction = isOnRoad ? this.config.friction : 0.93;
    this.speed *= friction;

    const maxSpeed = isOnRoad ? this.config.speed * 0.85 : this.config.speed * 0.55;
    if (Math.abs(this.speed) > maxSpeed) {
      this.speed = Math.sign(this.speed) * maxSpeed;
    }

    if (!isOnRoad && Math.abs(this.speed) > 1) {
      particles.add(this.x - Math.cos(this.angle) * 30, this.y - Math.sin(this.angle) * 30, 'dust', { 
        color: biome === 'COAST' ? '#e3c48d' : '#3e7033',
        size: 5, spread: 3
      });
    }

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    if (Math.abs(this.speed) > 0.5) {
      SFX.engine(Math.abs(this.speed) / this.config.speed);
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(2, 6, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(this.angle);

    // Body
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.roundRect(-28, -14, 56, 28, 8);
    ctx.fill();

    // Windshield
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(4, -10, 12, 20);
    
    // Tires
    ctx.fillStyle = '#222';
    ctx.fillRect(16, -16, 10, 5);
    ctx.fillRect(16, 11, 10, 5);
    ctx.fillRect(-22, -16, 10, 5);
    ctx.fillRect(-22, 11, 10, 5);

    // Lantern / Headlights glow in golden hour
    if (this.speed > 0.1 || this.active) {
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(26, -10, 4, 5);
      ctx.fillRect(26, 5, 4, 5);
    }

    ctx.restore();
  }
}
