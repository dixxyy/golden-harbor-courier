export const CONFIG = {
  WORLD_SIZE: 15000,
  CHUNK_SIZE: 800,
  ROAD_WIDTH: 80,
  SIDEWALK_WIDTH: 20,
  PLAYER: {
    SPEED: 3,
    SPRINT_SPEED: 6,
    RADIUS: 15,
  },
  VEHICLES: {
    BUGGY: { speed: 10, accel: 0.08, friction: 0.98, drift: 0.75, label: 'Explorer Buggy' },
    PICKUP: { speed: 8, accel: 0.06, friction: 0.985, drift: 0.8, label: 'Coastal Pickup' },
    COUPE: { speed: 12, accel: 0.1, friction: 0.975, drift: 0.7, label: 'Vintage Coupe' },
  },
  BIOMES: {
    MEADOW: { color: '#4d8c40', noise: '#3e7033', props: ['tree_oak', 'flower', 'bush'] },
    HIGHLAND: { color: '#2d4d27', noise: '#1d331a', props: ['tree_pine', 'rock'] },
    COAST: { color: '#e3c48d', noise: '#d3b47d', props: ['shell', 'driftwood'] },
    WATER: { color: '#3498db', foam: '#fff', ripple: 'rgba(255,255,255,0.4)' },
    TOWN: { color: '#7f8c8d', sidewalk: '#95a5a6' },
  },
  TIME_OF_DAY: {
    MORNING: { tint: 'rgba(255, 200, 100, 0.1)', ambient: 0.8 },
    NOON: { tint: 'rgba(255, 255, 255, 0)', ambient: 1.0 },
    GOLDEN: { tint: 'rgba(255, 100, 0, 0.15)', ambient: 0.7 },
    TWILIGHT: { tint: 'rgba(20, 20, 60, 0.4)', ambient: 0.3 },
  },
  COLORS: {
    ROAD: '#333',
    ROAD_LINE: '#f1c40f',
    PLAYER: '#3498db',
    VEHICLE: '#e74c3c',
    HUD_BG: 'rgba(0, 0, 0, 0.7)',
    HUD_ACCENT: '#2ecc71',
    UI_TEXT: '#ecf0f1',
  }
};
