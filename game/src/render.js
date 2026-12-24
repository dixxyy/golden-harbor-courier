import { CONFIG } from './config.js';
import { drawLandmark } from './landmarks.js';

function drawPrompt(ctx, x, y, text) {
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.font = 'bold 14px monospace';
  const tw = ctx.measureText(text).width;
  ctx.beginPath();
  ctx.roundRect(x - tw/2 - 15, y - 20, tw + 30, 40, 5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 5);
}

export function render(ctx, world, player, vehicles, tasks, minimap, camera, particles, time, timePhase) {
  const { width, height } = ctx.canvas;
  
  // Background / Water (Warm Sunlit Blue)
  ctx.fillStyle = '#4cb5f5';
  ctx.fillRect(0, 0, width, height);

  camera.apply(ctx);

  // Draw Ground & Biomes (Warm Rich Palette with Patches & Tufts)
  const viewX = camera.x - width / camera.zoom / 2;
  const viewY = camera.y - height / camera.zoom / 2;
  const viewW = width / camera.zoom;
  const viewH = height / camera.zoom;

  const step = 200;
  for (let x = Math.floor(viewX / step) * step; x < viewX + viewW; x += step) {
    for (let y = Math.floor(viewY / step) * step; y < viewY + viewH; y += step) {
      const cx = x + step / 2;
      const cy = y + step / 2;
      const biome = world.biomes.getBiome(cx, cy);

      // Warm sunlit biome base color
      let baseColor = '#68bb59';
      if (biome === 'WATER') baseColor = '#4cb5f5';
      else if (biome === 'COAST') baseColor = '#f4d8a2';
      else if (biome === 'HIGHLAND') baseColor = '#3a6b35';
      else if (biome === 'TOWN') baseColor = '#9aa0a6';

      ctx.fillStyle = baseColor;
      ctx.fillRect(x, y, step + 1, step + 1);

      // Subtle patches & details
      if (biome === 'MEADOW') {
        ctx.fillStyle = '#5ba84d';
        ctx.fillRect(x + 20, y + 20, 60, 60);
        ctx.fillStyle = '#72cf63';
        ctx.fillRect(x + 110, y + 100, 70, 70);

        // Tiny grass tufts & wildflowers
        ctx.fillStyle = '#e84393'; // Pink flower
        ctx.fillRect(x + 45, y + 55, 4, 4);
        ctx.fillStyle = '#fdcb6e'; // Yellow flower
        ctx.fillRect(x + 135, y + 45, 4, 4);
        ctx.fillStyle = '#ffffff'; // White flower
        ctx.fillRect(x + 90, y + 130, 4, 4);
      } else if (biome === 'COAST') {
        ctx.fillStyle = '#ebd09b';
        ctx.fillRect(x + 10, y + 10, step - 20, 30);
      } else if (biome === 'HIGHLAND') {
        ctx.fillStyle = '#2f592c';
        ctx.fillRect(x + 30, y + 30, 80, 80);
      }
    }
  }

  // Roads with warm cream/beige sidewalks & dashed center lines
  world.roads.forEach(r => {
    if (!camera.isVisible((r.x1+r.x2)/2, (r.y1+r.y2)/2, CONFIG.WORLD_SIZE, CONFIG.WORLD_SIZE)) return;
    
    // Sidewalks (Warm cream/beige)
    ctx.strokeStyle = '#f2e8dc';
    ctx.lineWidth = CONFIG.ROAD_WIDTH + 24;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();

    // Road Surface (Clean slate-grey)
    ctx.strokeStyle = '#525c65';
    ctx.lineWidth = CONFIG.ROAD_WIDTH;
    ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();
    
    // Dashed center line (Warm golden/white)
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3;
    ctx.setLineDash([25, 25]);
    ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();
    ctx.setLineDash([]);
  });

  // Dotted Golden Route Line to Active Objective
  if (tasks.target) {
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 196, 15, 0.85)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 14]);
    ctx.lineDashOffset = -time * 0.04;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(tasks.target.x, tasks.target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Props (Trees, Rocks, etc.) with 2.5D Layered Canopies & Soft Shadows
  const props = world.getPropsInView(camera);
  props.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    
    // Soft elliptical drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 8, p.size / 2.2, p.size / 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.type === 'tree_oak') {
      // Trunk
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(-5, -12, 10, 22);
      // Canopy back layer
      ctx.fillStyle = '#3d7a41';
      ctx.beginPath();
      ctx.arc(0, -22, p.size * 0.52, 0, Math.PI * 2);
      ctx.fill();
      // Canopy front layer (layered 2.5D look)
      ctx.fillStyle = '#58a45e';
      ctx.beginPath();
      ctx.arc(-4, -26, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      // Highlight dot
      ctx.fillStyle = '#76c766';
      ctx.beginPath();
      ctx.arc(-8, -32, p.size * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'tree_pine') {
      // Trunk
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(-4, -8, 8, 18);
      // Layered pine triangular canopies
      ctx.fillStyle = '#1b5e20';
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 1.2); ctx.lineTo(-p.size * 0.55, -p.size * 0.4); ctx.lineTo(p.size * 0.55, -p.size * 0.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.8); ctx.lineTo(-p.size * 0.65, 0); ctx.lineTo(p.size * 0.65, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#388e3c';
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.4); ctx.lineTo(-p.size * 0.5, 12); ctx.lineTo(p.size * 0.5, 12); ctx.closePath(); ctx.fill();
    } else if (p.type === 'rock') {
      ctx.fillStyle = '#78909c';
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#90a4ae';
      ctx.beginPath();
      ctx.arc(-p.size / 10, -p.size / 10, p.size / 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Landmarks
  tasks.landmarks.forEach(l => {
    if (camera.isVisible(l.x, l.y, 500, 500)) {
      drawLandmark(ctx, l, time, tasks.discovered.has(l.id));
    }
  });

  // Vehicles
  vehicles.forEach(v => {
    if (camera.isVisible(v.x, v.y, 100, 100)) v.draw(ctx);
  });

  // Player
  player.draw(ctx, time);

  // Particles
  particles.draw(ctx);

  // Collectible Lantern Shards & Popups
  tasks.drawShards(ctx, camera);
  tasks.drawPopups(ctx, camera);

  camera.restore(ctx);

  // Cloud Shadows (Atmospheric Life)
  ctx.save();
  const cloudTime = time * 0.00005;
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let i = 0; i < 5; i++) {
    const cx = ((cloudTime + i * 0.2) % 1) * width * 2 - width;
    const cy = Math.sin(cloudTime + i) * 200 + height / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 300, 150, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Day/Night Tint
  ctx.fillStyle = CONFIG.TIME_OF_DAY[timePhase].tint;
  ctx.fillRect(0, 0, width, height);

  // Screen Edge Vignette
  const grad = ctx.createRadialGradient(width/2, height/2, width/4, width/2, height/2, width);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // HUD
  tasks.draw(ctx, player);
  minimap.draw(ctx, world, player, vehicles, tasks.landmarks, tasks.discovered);

  // Interaction Prompts
  if (!player.inVehicle) {
    const nearbyVehicle = vehicles.find(v => Math.hypot(v.x - player.x, v.y - player.y) < 80);
    if (nearbyVehicle) {
      drawPrompt(ctx, width/2, height/2 - 100, `[E] DRIVE ${nearbyVehicle.config.label.toUpperCase()}`);
    } else {
      const nearbyLandmark = tasks.landmarks.find(l => Math.hypot(l.x - player.x, l.y - player.y) < 150);
      if (nearbyLandmark) {
        if (!tasks.discovered.has(nearbyLandmark.id)) {
          drawPrompt(ctx, width/2, height/2 - 150, `[E] DELIVER TO ${nearbyLandmark.name.toUpperCase()}`);
        } else {
          drawPrompt(ctx, width/2, height/2 - 150, `[E] INSPECT ${nearbyLandmark.name.toUpperCase()}`);
        }
      }
    }
  } else {
    drawPrompt(ctx, width/2, height/2 - 120, '[E] EXIT VEHICLE');
  }

  // Speedometer
  if (player.inVehicle) {
    const speed = Math.abs(player.vehicle.speed * 5).toFixed(0);
    ctx.fillStyle = CONFIG.COLORS.HUD_BG;
    ctx.fillRect(width/2 - 60, height - 90, 120, 35);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`${speed} km/h`, width/2, height - 66);
  }

  // Compact bottom-center control pill
  ctx.save();
  const ctrlText = "WASD move/drive · E interact/car";
  ctx.font = 'bold 12px monospace';
  const cw = ctx.measureText(ctrlText).width;
  ctx.fillStyle = 'rgba(17, 20, 27, 0.85)';
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(width / 2 - cw / 2 - 20, height - 45, cw + 40, 32, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f3e5ab';
  ctx.textAlign = 'center';
  ctx.fillText(ctrlText, width / 2, height - 24);
  ctx.restore();
}
