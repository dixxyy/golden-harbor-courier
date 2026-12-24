import { CONFIG } from './config.js';
import { SFX } from './audio.js';

export class Tasks {
  constructor(landmarks) {
    this.landmarks = landmarks;
    this.discovered = new Set();
    this.target = null;
    this.coins = 0;
    this.popups = [];
    this.shards = [];
    this.generateShards();
    this.selectNext();
  }

  generateShards() {
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 400 + Math.random() * 5500;
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;
      this.shards.push({
        x: x,
        y: y,
        collected: false,
        pulse: Math.random() * Math.PI * 2
      });
    }
  }

  selectNext() {
    const hidden = this.landmarks.filter(l => !this.discovered.has(l.id));
    if (hidden.length > 0) {
      this.target = hidden[Math.floor(Math.random() * hidden.length)];
    } else {
      this.target = null;
    }
  }

  addPopup(text, x, y) {
    this.popups.push({ text, x, y, alpha: 1.0, life: 60 });
  }

  update(player, particles) {
    const px = player.inVehicle ? player.vehicle.x : player.x;
    const py = player.inVehicle ? player.vehicle.y : player.y;

    // Check shard collection
    this.shards.forEach(s => {
      if (!s.collected) {
        s.pulse += 0.1;
        const d = Math.hypot(s.x - px, s.y - py);
        if (d < 45) {
          s.collected = true;
          this.coins += 5;
          SFX.pickup();
          this.addPopup('+5 COINS', s.x, s.y - 25);
          if (particles) {
            for (let i = 0; i < 8; i++) {
              particles.add(s.x, s.y, 'dust', { color: '#f1c40f', size: 4, spread: 3 });
            }
          }
        }
      }
    });

    // Update floating popups
    this.popups.forEach(p => {
      p.y -= 0.6;
      p.life--;
      p.alpha = Math.max(0, p.life / 60);
    });
    this.popups = this.popups.filter(p => p.life > 0);

    // Check target landmark
    if (this.target) {
      const d = Math.hypot(px - this.target.x, py - this.target.y);
      if (d < 150 && !this.discovered.has(this.target.id)) {
        this.discovered.add(this.target.id);
        this.coins += 25;
        SFX.pickup();
        this.addPopup('+25 COINS - DELIVERY COMPLETE!', this.target.x, this.target.y - 45);
        if (particles) {
          for (let i = 0; i < 30; i++) {
            particles.add(this.target.x, this.target.y, 'dust', { color: '#f3e5ab', size: 6, spread: 5 });
          }
        }
        this.selectNext();
        return 'DISCOVERED';
      }
    }
    return null;
  }

  drawShards(ctx, camera) {
    const t = performance.now() * 0.003;
    this.shards.forEach(s => {
      if (s.collected) return;
      if (!camera.isVisible(s.x, s.y, 60, 60)) return;

      ctx.save();
      ctx.translate(s.x, s.y);
      
      // Glow shadow
      ctx.fillStyle = 'rgba(241, 196, 15, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 18 + Math.sin(t + s.pulse) * 5, 0, Math.PI * 2);
      ctx.fill();

      // Lantern shard body
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-2, -2, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  drawPopups(ctx, camera) {
    this.popups.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = '#f3e5ab';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });
  }

  draw(ctx, player) {
    const { width, height } = ctx.canvas;
    
    // Top-Center Title Banner: "GOLDEN HARBOR COURIER"
    ctx.save();
    const titleText = "GOLDEN HARBOR COURIER";
    ctx.font = 'bold 15px monospace';
    const tw = ctx.measureText(titleText).width;
    ctx.fillStyle = 'rgba(17, 20, 27, 0.85)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(width / 2 - tw / 2 - 20, 15, tw + 40, 32, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f3e5ab';
    ctx.textAlign = 'center';
    ctx.fillText(titleText, width / 2, 36);
    ctx.restore();

    // Coin Counter (Top Right)
    ctx.save();
    ctx.fillStyle = 'rgba(17, 20, 27, 0.85)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(width - 180, 20, 140, 40, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`🪙 ${this.coins} COINS`, width - 165, 45);
    ctx.restore();

    // Objective Card (Top-Left) with warm gold border
    ctx.fillStyle = 'rgba(17, 20, 27, 0.85)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(40, 20, 310, 105, 10);
    ctx.fill();
    ctx.stroke();

    if (this.target) {
      ctx.fillStyle = '#d4af37';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('ACTIVE OBJECTIVE', 60, 45);
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(this.target.name.toUpperCase(), 60, 70);
      
      ctx.font = '11px monospace';
      ctx.fillStyle = '#b0bec5';
      ctx.fillText(this.target.desc, 60, 90);

      const px = player.inVehicle ? player.vehicle.x : player.x;
      const py = player.inVehicle ? player.vehicle.y : player.y;
      const d = Math.hypot(px - this.target.x, py - this.target.y);
      ctx.fillStyle = '#f3e5ab';
      ctx.textAlign = 'right';
      ctx.fillText(`${(d / 10).toFixed(0)}m`, 325, 70);
      
      // Compass arrow
      const angle = Math.atan2(this.target.y - py, this.target.x - px);
      ctx.save();
      ctx.translate(305, 40);
      ctx.rotate(angle);
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.moveTo(8, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5);
      ctx.fill();
      ctx.restore();
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#fff';
      ctx.fillText('HARBOR FULLY EXPLORED!', 60, 70);
    }

    // Discovery Progress Bar
    ctx.fillStyle = 'rgba(17, 20, 27, 0.85)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(40, 135, 310, 22, 6);
    ctx.fill();
    ctx.stroke();

    const progress = this.discovered.size / this.landmarks.length;
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.roundRect(42, 137, 306 * progress, 18, 4);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DELIVERY EXPLORATION: ${this.discovered.size} / ${this.landmarks.length}`, 195, 150);
    ctx.textAlign = 'left';
  }
}
