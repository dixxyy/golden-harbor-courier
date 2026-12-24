import { World } from './world.js';
import { Player } from './player.js';
import { Vehicle } from './vehicle.js';
import { Minimap } from './minimap.js';
import { Tasks } from './tasks.js';
import { render } from './render.js';
import { input } from './input.js';
import { initAudio, SFX } from './audio.js';
import { Camera } from './camera.js';
import { Particles } from './particles.js';
import { LANDMARK_DATA } from './landmarks.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const world = new World();
const player = new Player();
const camera = new Camera();
const particles = new Particles();
const minimap = new Minimap();
const tasks = new Tasks(LANDMARK_DATA);

const vehicles = [
  new Vehicle(-300, -300, 'BUGGY'),
  new Vehicle(500, 1000, 'PICKUP'),
  new Vehicle(-1500, 2000, 'COUPE'),
  new Vehicle(2000, -500, 'BUGGY'),
];

let timePhase = 'NOON';
const phases = ['MORNING', 'NOON', 'GOLDEN', 'TWILIGHT'];
let initialized = false;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

window.addEventListener('keydown', e => {
  if (e.code === 'KeyE') {
    if (!initialized) { initAudio(); initialized = true; }
    handleInteract();
  }
  if (e.code === 'KeyN') {
    const idx = (phases.indexOf(timePhase) + 1) % phases.length;
    timePhase = phases[idx];
  }
});

function handleInteract() {
  if (player.inVehicle) {
    player.inVehicle = false;
    player.vehicle.active = false;
    player.x = player.vehicle.x + 60;
    player.y = player.vehicle.y;
    player.vehicle = null;
    SFX.exit();
  } else {
    const nearbyVehicle = vehicles.find(v => Math.hypot(v.x - player.x, v.y - player.y) < 80);
    if (nearbyVehicle) {
      player.inVehicle = true;
      player.vehicle = nearbyVehicle;
      nearbyVehicle.active = true;
      SFX.enter();
    } else {
      const nearbyLandmark = tasks.landmarks.find(l => Math.hypot(l.x - player.x, l.y - player.y) < 150);
      if (nearbyLandmark) {
        if (!tasks.discovered.has(nearbyLandmark.id)) {
          tasks.discovered.add(nearbyLandmark.id);
          if (tasks.target && tasks.target.id === nearbyLandmark.id) {
            tasks.selectNext();
          }
        }
        SFX.pickup();
      }
    }
  }
}

function update(time) {
  input.init(); // Just ensures listeners are active
  
  player.update(input, world.biomes, particles);
  vehicles.forEach(v => v.update(input, world.biomes, particles));
  particles.update();

  if (player.inVehicle && Math.abs(player.vehicle.speed) > 0.5) {
    const vx = player.vehicle.x - Math.cos(player.vehicle.angle) * 35;
    const vy = player.vehicle.y - Math.sin(player.vehicle.angle) * 35;
    particles.add(vx, vy, 'dust', { color: 'rgba(210, 180, 140, 0.4)', size: 4, spread: 2 });
  }

  if (player.inVehicle) {
    player.x = player.vehicle.x;
    player.y = player.vehicle.y;
    player.angle = player.vehicle.angle;
    camera.update(player, input, Math.abs(player.vehicle.speed));
  } else {
    camera.update(player, input, player.isSprinting ? 6 : 3);
  }

  tasks.update(player, particles);
}

function loop(time) {
  update(time);
  render(ctx, world, player, vehicles, tasks, minimap, camera, particles, time, timePhase);
  requestAnimationFrame(loop);
}

input.init();
requestAnimationFrame(loop);
