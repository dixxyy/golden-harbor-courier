import { CONFIG } from './config.js';
import { mulberry32 } from './random.js';

export class Biomes {
  constructor(seed) {
    this.rng = mulberry32(seed);
  }

  getBiome(x, y) {
    // Simple noise-like biome distribution based on distance from center/axes
    const d = Math.hypot(x, y);
    const angle = Math.atan2(y, x);
    
    if (d > 6000 + Math.sin(angle * 3) * 500) return 'WATER';
    if (d > 5000 + Math.cos(angle * 5) * 400) return 'COAST';
    
    // Town in center
    if (Math.abs(x) < 800 && Math.abs(y) < 800) return 'TOWN';
    
    // Check for highlands (pine forest regions)
    const highlandNoise = Math.sin(x / 2000) * Math.cos(y / 2000);
    if (highlandNoise > 0.3) return 'HIGHLAND';
    
    return 'MEADOW';
  }

  getSurfaceColor(x, y) {
    const biome = this.getBiome(x, y);
    return CONFIG.BIOMES[biome]?.color || '#000';
  }
}
