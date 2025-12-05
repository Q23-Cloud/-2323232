// @ts-nocheck
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FOLIAGE_VERTEX_SHADER, FOLIAGE_FRAGMENT_SHADER, PARTICLE_COUNT, TREE_HEIGHT, TREE_RADIUS_BASE, LUXURY_COLORS } from '../constants';
import { TreeState } from '../types';

interface FoliageProps {
  treeState: TreeState;
}

export const Foliage: React.FC<FoliageProps> = ({ treeState }) => {
  const shaderMaterialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Calculate Dual Positions
  const { positions, chaosPositions, targetPositions, randoms } = useMemo(() => {
    const chaosPos = new Float32Array(PARTICLE_COUNT * 3);
    const targetPos = new Float32Array(PARTICLE_COUNT * 3);
    const rands = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // 1. Target Position (Cone Spiral)
      const ratio = i / PARTICLE_COUNT;
      const angle = ratio * Math.PI * 40; // Many spirals
      const y = ratio * TREE_HEIGHT;
      const r = (1 - ratio) * TREE_RADIUS_BASE; // Taper towards top
      
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      
      targetPos[i * 3] = x;
      targetPos[i * 3 + 1] = y - (TREE_HEIGHT / 2); // Center Y
      targetPos[i * 3 + 2] = z;

      // 2. Chaos Position (Random Sphere)
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const radius = 15 + Math.random() * 10; // Large explosion radius
      
      const cx = radius * Math.sin(phi) * Math.cos(theta);
      const cy = radius * Math.sin(phi) * Math.sin(theta);
      const cz = radius * Math.cos(phi);
      
      chaosPos[i * 3] = cx;
      chaosPos[i * 3 + 1] = cy;
      chaosPos[i * 3 + 2] = cz;
      
      rands[i] = Math.random();
    }
    
    return {
      positions: targetPos, // Initial positions buffer
      chaosPositions: chaosPos,
      targetPositions: targetPos,
      randoms: rands
    };
  }, []);

  useFrame((state) => {
    if (shaderMaterialRef.current) {
      // Update time for subtle sparkle
      shaderMaterialRef.current.uniforms.uTime.value = state.clock.elapsedTime;

      // Lerp progress based on state
      const targetProgress = treeState === TreeState.FORMED ? 1.0 : 0.0;
      
      // Smooth interpolation using simple lerp
      shaderMaterialRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
        shaderMaterialRef.current.uniforms.uProgress.value,
        targetProgress,
        0.05 // Interpolation speed
      );
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 1 }, // Start formed
    uSize: { value: 0.15 },
    uColor1: { value: new THREE.Color(LUXURY_COLORS.emerald) },
    uColor2: { value: new THREE.Color(LUXURY_COLORS.emeraldLight) },
  }), []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aChaosPos"
          count={PARTICLE_COUNT}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTargetPos"
          count={PARTICLE_COUNT}
          array={targetPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={PARTICLE_COUNT}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderMaterialRef}
        vertexShader={FOLIAGE_VERTEX_SHADER}
        fragmentShader={FOLIAGE_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};