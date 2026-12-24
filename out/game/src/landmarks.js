import { CONFIG } from './config.js';

export const LANDMARK_DATA = [
  { id: 'lighthouse', name: 'Old Lighthouse', x: 5500, y: 1000, type: 'lighthouse', desc: 'A beacon guiding ships home.' },
  { id: 'windmill', name: 'Valley Windmill', x: -1200, y: -3000, type: 'windmill', desc: 'Harvesting the valley breeze.' },
  { id: 'shrine', name: 'Sun Shrine', x: 2500, y: 2500, type: 'shrine', desc: 'An ancient place of worship.' },
  { id: 'watchtower', name: 'Lookout Watchtower', x: -4000, y: 4000, type: 'watchtower', desc: 'Keeping watch over the borders.' },
  { id: 'market', name: 'Town Market Square', x: 0, y: 0, type: 'market', desc: 'The heart of local commerce.' },
  { id: 'pier', name: 'Harbor Pier', x: 5800, y: -2000, type: 'pier', desc: 'Where the land meets the sea.' },
];

export function drawLandmark(ctx, l, time, discovered) {
  const t = time / 1000;
  ctx.save();
  ctx.translate(l.x, l.y);

  // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(20, 30, 60, 20, 0, 0, Math.PI * 2);
    ctx.fill();

  if (!discovered) {
    // Discovery ring
    ctx.strokeStyle = `rgba(46, 204, 113, ${0.5 + Math.sin(t * 4) * 0.3})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 80 + Math.sin(t * 2) * 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Handcrafted Silhouettes
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;

  if (l.type === 'lighthouse') {
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-20, -100, 40, 120);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-20, -80, 40, 20);
    ctx.fillRect(-20, -40, 40, 20);
    // Lantern
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.arc(0, -110, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beam
    const beamAngle = t;
    ctx.save();
    ctx.rotate(beamAngle);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 400);
    grad.addColorStop(0, 'rgba(241, 196, 15, 0.4)');
    grad.addColorStop(1, 'rgba(241, 196, 15, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 400, -0.2, 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (l.type === 'windmill') {
    ctx.fillStyle = '#795548';
    ctx.beginPath();
    ctx.moveTo(-30, 20);
    ctx.lineTo(30, 20);
    ctx.lineTo(15, -60);
    ctx.lineTo(-15, -60);
    ctx.closePath();
    ctx.fill();
    // Sails
    ctx.save();
    ctx.translate(0, -50);
    ctx.rotate(t * 0.5);
    ctx.fillStyle = '#ecf0f1';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(0, -2, 60, 15);
    }
    ctx.restore();
  } else if (l.type === 'shrine') {
    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(-40, -10, 80, 30);
    ctx.fillRect(-30, -30, 60, 20);
    // Core
    ctx.fillStyle = `rgba(52, 152, 219, ${0.7 + Math.sin(t * 3) * 0.3})`;
    ctx.beginPath();
    ctx.arc(0, -50 + Math.sin(t * 2) * 5, 15, 0, Math.PI * 2);
    ctx.fill();
  } else if (l.type === 'watchtower') {
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-5, -80, 10, 100);
    ctx.fillRect(-30, -85, 60, 10);
    ctx.fillStyle = '#d32f2f';
    // Flag
    ctx.beginPath();
    ctx.moveTo(5, -80);
    ctx.lineTo(30 + Math.sin(t * 5) * 5, -70);
    ctx.lineTo(5, -60);
    ctx.fill();
  } else if (l.type === 'market') {
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = i === 0 ? '#e67e22' : '#f1c40f';
      ctx.fillRect(i * 35 - 15, -20, 30, 40);
      ctx.fillStyle = '#fff';
      ctx.fillRect(i * 35 - 15, -20, 30, 10);
    }
  } else if (l.type === 'pier') {
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(-20, -20, 150, 40);
    // Boat
    ctx.save();
    ctx.translate(100, 30 + Math.sin(t) * 5);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(30, 0);
    ctx.lineTo(20, 15);
    ctx.lineTo(-20, 15);
    ctx.fill();
    ctx.restore();
  }

  // Floating Nameplate
  if (discovered) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(l.name.toUpperCase(), 0, -130);
  }

  ctx.restore();
}
