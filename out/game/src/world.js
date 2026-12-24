import { CONFIG } from './config.js';
import { Biomes } from './biomes.js';
import { mulberry32 } from './random.js';

export class World {
  constructor() {
    this.biomes = new Biomes(12345);
    this.roads = [];
    this.props = [];
    this.chunks = new Map();
    this.generateRoads();
    this.spawnProps();
  }

  generateRoads() {
    const step = CONFIG.CHUNK_SIZE;
    for (let x = 0; x <= CONFIG.WORLD_SIZE / 2; x += step * 2) {
      this.roads.push({ x1: x, y1: -CONFIG.WORLD_SIZE / 2, x2: x, y2: CONFIG.WORLD_SIZE / 2 });
      if (x !== 0) this.roads.push({ x1: -x, y1: -CONFIG.WORLD_SIZE / 2, x2: -x, y2: CONFIG.WORLD_SIZE / 2 });
    }
    for (let y = 0; y <= CONFIG.WORLD_SIZE / 2; y += step * 2) {
      this.roads.push({ x1: -CONFIG.WORLD_SIZE / 2, y1: y, x2: CONFIG.WORLD_SIZE / 2, y2: y });
      if (y !== 0) this.roads.push({ x1: -CONFIG.WORLD_SIZE / 2, y1: -y, x2: CONFIG.WORLD_SIZE / 2, y2: -y });
    }
  }

  spawnProps() {
    const rng = mulberry32(99);
    for (let i = 0; i < 2000; i++) {
      const x = (rng() - 0.5) * CONFIG.WORLD_SIZE;
      const y = (rng() - 0.5) * CONFIG.WORLD_SIZE;
      const biome = this.biomes.getBiome(x, y);
      
      if (biome === 'WATER') continue;
      
      // Avoid roads
      if (Math.abs(x % (CONFIG.CHUNK_SIZE * 2)) < 150 || Math.abs(y % (CONFIG.CHUNK_SIZE * 2)) < 150) continue;

      const props = CONFIG.BIOMES[biome].props || [];
      if (props.length === 0) continue;
      const type = props[Math.floor(rng() * props.length)];
      this.props.push({ x, y, type, size: 20 + rng() * 30, rotation: rng() * Math.PI * 2 });
    }
  }

  getPropsInView(camera) {
    return this.props.filter(p => camera.isVisible(p.x, p.y, 100, 100));
  }
}
