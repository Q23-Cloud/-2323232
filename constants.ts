export const TREE_HEIGHT = 12;
export const TREE_RADIUS_BASE = 5;
export const PARTICLE_COUNT = 8000;
export const ORNAMENT_COUNT = 300;
export const POLAROID_COUNT = 40;

export const LUXURY_COLORS = {
  emerald: '#004020',
  emeraldLight: '#006b3c',
  gold: '#FFD700',
  goldDark: '#B8860B',
  silver: '#C0C0C0',
  warmLight: '#FFFACD',
};

// Shader code for the foliage particles to handle interpolation on GPU
export const FOLIAGE_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uProgress; // 0.0 (Chaos) to 1.0 (Formed)
  uniform float uSize;
  
  attribute vec3 aChaosPos;
  attribute vec3 aTargetPos;
  attribute float aRandom;
  
  varying vec3 vColor;
  
  void main() {
    // Interpolate position
    vec3 pos = mix(aChaosPos, aTargetPos, uProgress);
    
    // Add some subtle noise movement based on time
    float noise = sin(uTime * 2.0 + aRandom * 10.0) * 0.1;
    if (uProgress < 0.5) {
      pos.y += noise;
      pos.x += cos(uTime + aRandom) * 0.1;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation
    gl_PointSize = uSize * (300.0 / -mvPosition.z);
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const FOLIAGE_FRAGMENT_SHADER = `
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  
  void main() {
    // Circular particle
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Gradient mix
    vec3 finalColor = mix(uColor1, uColor2, 0.5);
    
    // Add a shiny core
    if (r < 0.1) {
      finalColor = vec3(1.0);
    }
    
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;
