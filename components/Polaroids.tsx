// @ts-nocheck
import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { POLAROID_COUNT, TREE_HEIGHT, TREE_RADIUS_BASE } from '../constants';
import { TreeState } from '../types';

interface PolaroidsProps {
  treeState: TreeState;
}

// Generates a random image URL from picsum to ensure variety
const getRandomImage = (id: number) => `https://picsum.photos/200/200?random=${id}`;

export const Polaroids: React.FC<PolaroidsProps> = ({ treeState }) => {
  // We cannot use InstancedMesh easily because each needs a unique texture.
  // We will render individual meshes, which is fine for ~40 items.
  const indices = useMemo(() => Array.from({ length: POLAROID_COUNT }, (_, i) => i), []);
  
  return (
    <group>
      {indices.map((i) => (
        <SinglePolaroid key={i} index={i} treeState={treeState} />
      ))}
    </group>
  );
};

const SinglePolaroid: React.FC<{ index: number, treeState: TreeState }> = ({ index, treeState }) => {
  const meshRef = useRef<THREE.Group>(null);
  const texture = useTexture(getRandomImage(index));

  const { targetPos, targetRot, chaosPos, chaosRot } = useMemo(() => {
    // Tree Position
    const y = (Math.random() * TREE_HEIGHT * 0.8); // Mostly lower/middle part
    const r = ((TREE_HEIGHT - y) / TREE_HEIGHT) * TREE_RADIUS_BASE + 0.5; // Float slightly outside
    const angle = Math.random() * Math.PI * 2;
    
    const tp = new THREE.Vector3(
      Math.cos(angle) * r,
      y - (TREE_HEIGHT / 2),
      Math.sin(angle) * r
    );
    // Look away from center
    const lookAtPos = new THREE.Vector3(tp.x * 2, tp.y, tp.z * 2); 
    const dummy = new THREE.Object3D();
    dummy.position.copy(tp);
    dummy.lookAt(lookAtPos);
    // Add some random tilt
    dummy.rotateZ((Math.random() - 0.5) * 0.5);
    
    // Chaos Position
    const cr = 8 + Math.random() * 8;
    const cAngle = Math.random() * Math.PI * 2;
    const cH = (Math.random() - 0.5) * 20;
    const cp = new THREE.Vector3(Math.cos(cAngle) * cr, cH, Math.sin(cAngle) * cr);
    const dummyC = new THREE.Object3D();
    dummyC.position.copy(cp);
    dummyC.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);

    return {
      targetPos: tp,
      targetRot: dummy.quaternion,
      chaosPos: cp,
      chaosRot: dummyC.quaternion
    };
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const isFormed = treeState === TreeState.FORMED;
    const speed = 2.0;

    const destPos = isFormed ? targetPos : chaosPos;
    const destRot = isFormed ? targetRot : chaosRot;

    // Add floating wobble
    const time = state.clock.elapsedTime;
    const wobble = new THREE.Vector3(
        0, 
        Math.sin(time + index) * 0.05, 
        0
    );

    meshRef.current.position.lerp(destPos.clone().add(wobble), speed * delta);
    meshRef.current.quaternion.slerp(destRot, speed * delta);
  });

  return (
    <group ref={meshRef}>
        {/* White Border */}
        <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.2, 1.5]} />
            <meshStandardMaterial color="#fffff0" roughness={0.8} />
        </mesh>
        {/* Photo */}
        <mesh position={[0, 0.15, 0]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={texture} />
        </mesh>
    </group>
  );
};