import { CONFIG } from './config.js';

export class Minimap {
  draw(ctx, world, player, vehicles, landmarks, discovered) {
    const size = 180;
    const margin = 20;
    const x = ctx.canvas.width - size - margin;
    const y = margin;

    ctx.save();
    // Circular Mask
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
    ctx.fillStyle = CONFIG.COLORS.HUD_BG;
    ctx.fill();
    ctx.clip();

    const scale = size / 4000;
    ctx.translate(x + size/2, y + size/2);
    ctx.scale(scale, scale);
    ctx.translate(-player.x, -player.y);

    // Draw Water
    ctx.fillStyle = CONFIG.BIOMES.WATER.color;
    ctx.fillRect(player.x - 2000, player.y - 2000, 4000, 4000);

    // Draw Biomes (Simplified)
    ctx.fillStyle = CONFIG.BIOMES.MEADOW.color;
    ctx.beginPath();
    ctx.arc(0, 0, 6000, 0, Math.PI * 2);
    ctx.fill();

    // Roads
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 100;
    world.roads.forEach(r => {
      ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();
    });

    // Landmarks
    landmarks.forEach(l => {
      ctx.fillStyle = discovered.has(l.id) ? '#2ecc71' : '#f1c40f';
      ctx.beginPath(); ctx.arc(l.x, l.y, 150, 0, Math.PI * 2); ctx.fill();
    });

    ctx.restore();

    // Compass Ring
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', x + size/2, y + 15);
    ctx.fillText('S', x + size/2, y + size - 5);
    ctx.fillText('W', x + 10, y + size/2 + 5);
    ctx.fillText('E', x + size - 10, y + size/2 + 5);

    // Player indicator
    ctx.save();
    ctx.translate(x + size/2, y + size/2);
    ctx.rotate(player.angle);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-6, 5);
    ctx.fill();
    ctx.restore();
  }
}
