// @ts-nocheck
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, Stars, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { Polaroids } from './Polaroids';
import { TreeState } from '../types';
import { LUXURY_COLORS } from '../constants';

interface ExperienceProps {
  treeState: TreeState;
  handPos: { x: number, y: number };
}

export const Experience: React.FC<ExperienceProps> = ({ treeState, handPos }) => {
  const cameraGroupRef = useRef<THREE.Group>(null);
  
  useFrame((state, delta) => {
    if (cameraGroupRef.current) {
        // Smoothly rotate camera group based on hand horizontal position
        // Map handX (-1 to 1) to rotation angle
        const targetRotationY = -handPos.x * Math.PI * 0.5; // +/- 90 degrees
        
        cameraGroupRef.current.rotation.y = THREE.MathUtils.lerp(
            cameraGroupRef.current.rotation.y,
            targetRotationY,
            2.0 * delta
        );

        // Subtle vertical tilt based on handY
        const targetRotationX = handPos.y * 0.2;
        cameraGroupRef.current.rotation.x = THREE.MathUtils.lerp(
            cameraGroupRef.current.rotation.x,
            targetRotationX,
            2.0 * delta
        );
    }
  });

  return (
    <>
      {/* Environment & Lighting */}
      {/* Synthetic Environment to avoid HDRI fetch errors */}
      <Environment resolution={512}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={10} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={5} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="circle" intensity={5} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
          <Lightformer form="circle" intensity={5} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
          <Lightformer intensity={2} rotation-y={Math.PI / 2} position={[-50, 2, 0]} scale={[100, 2, 1]} color={LUXURY_COLORS.gold} />
        </group>
      </Environment>

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <ambientLight intensity={0.2} color={LUXURY_COLORS.emerald} />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={200} 
        color={LUXURY_COLORS.gold} 
        castShadow 
      />
      <pointLight position={[-10, 5, -10]} intensity={50} color={LUXURY_COLORS.silver} />

      {/* Camera Rig */}
      <group ref={cameraGroupRef}>
          <PerspectiveCamera makeDefault position={[0, 2, 18]} fov={50} />
      </group>

      {/* Main Content */}
      <group position={[0, 0, 0]}>
        <Foliage treeState={treeState} />
        <Ornaments treeState={treeState} />
        <Polaroids treeState={treeState} />
      </group>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};