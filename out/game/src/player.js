import { CONFIG } from './config.js';
import { SFX } from './audio.js';

export class Player {
  constructor() {
    this.x = -150; // Spawn near intersection
    this.y = -150;
    this.angle = 0;
    this.inVehicle = false;
    this.vehicle = null;
    this.walkFrame = 0;
    this.isSprinting = false;
  }

  update(input, biomes, particles) {
    if (this.inVehicle) return;

    this.isSprinting = input.isPressed('ShiftLeft') || input.isPressed('ShiftRight');
    const speed = this.isSprinting ? CONFIG.PLAYER.SPRINT_SPEED : CONFIG.PLAYER.SPEED;

    let dx = 0, dy = 0;
    if (input.isPressed('KeyW') || input.isPressed('ArrowUp')) dy -= 1;
    if (input.isPressed('KeyS') || input.isPressed('ArrowDown')) dy += 1;
    if (input.isPressed('KeyA') || input.isPressed('ArrowLeft')) dx -= 1;
    if (input.isPressed('KeyD') || input.isPressed('ArrowRight')) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const mag = Math.hypot(dx, dy);
      this.x += (dx / mag) * speed;
      this.y += (dy / mag) * speed;
      this.angle = Math.atan2(dy, dx);
      this.walkFrame += speed * 0.1;

      if (Math.floor(this.walkFrame) % 15 === 0) {
        const surf = biomes.getBiome(this.x, this.y);
        SFX.step(surf);
        particles.add(this.x, this.y, 'dust', { color: 'rgba(255,255,255,0.3)', size: 3, decay: 0.05 });
      }
    }
  }

  draw(ctx, time) {
    if (this.inVehicle) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.arc(8, 8, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(this.angle);

    // Animated Body (2.5D top-down)
    const legOff = Math.sin(this.walkFrame) * 10;
    
    // Legs/Feet
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(-8, -12 + legOff, 6, 8);
    ctx.fillRect(-8, 4 - legOff, 6, 8);

    // Torso/Backpack
    ctx.fillStyle = '#3498db';
    ctx.fillRect(-10, -10, 15, 20);
    ctx.fillStyle = '#2980b9'; // Backpack
    ctx.fillRect(-12, -8, 8, 16);

    // Head/Hat
    ctx.fillStyle = '#f3e5ab'; // Skin
    ctx.beginPath();
    ctx.arc(2, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e67e22'; // Hat
    ctx.beginPath();
    ctx.arc(2, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
