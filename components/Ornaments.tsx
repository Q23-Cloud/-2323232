// @ts-nocheck
import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ORNAMENT_COUNT, TREE_HEIGHT, TREE_RADIUS_BASE, LUXURY_COLORS } from '../constants';
import { TreeState } from '../types';

interface OrnamentsProps {
  treeState: TreeState;
}

export const Ornaments: React.FC<OrnamentsProps> = ({ treeState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Data for each instance
  const { targets, chaos } = useMemo(() => {
    const t = [];
    const c = [];
    const tempObj = new THREE.Object3D();

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      // Target: Random placements ON the tree cone surface
      const y = Math.random() * TREE_HEIGHT;
      const r = ((TREE_HEIGHT - y) / TREE_HEIGHT) * TREE_RADIUS_BASE; // Radius at height y
      const angle = Math.random() * Math.PI * 2;
      
      // Add slight inset so they nestle in leaves
      const rInset = r * 0.9; 
      
      tempObj.position.set(
        Math.cos(angle) * rInset,
        y - (TREE_HEIGHT / 2),
        Math.sin(angle) * rInset
      );
      tempObj.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const scale = 0.2 + Math.random() * 0.3;
      tempObj.scale.set(scale, scale, scale);
      tempObj.updateMatrix();
      t.push(tempObj.matrix.clone());

      // Chaos: Random float
      const cr = 10 + Math.random() * 15;
      const cTheta = Math.random() * Math.PI * 2;
      const cPhi = Math.acos(2 * Math.random() - 1);
      
      tempObj.position.set(
        cr * Math.sin(cPhi) * Math.cos(cTheta),
        cr * Math.sin(cPhi) * Math.sin(cTheta),
        cr * Math.cos(cPhi)
      );
      tempObj.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      tempObj.scale.set(scale, scale, scale);
      tempObj.updateMatrix();
      c.push(tempObj.matrix.clone());
    }

    return { targets: t, chaos: c };
  }, []);

  useLayoutEffect(() => {
    if (meshRef.current) {
        // Initialize with target positions
        targets.forEach((matrix, i) => {
            meshRef.current!.setMatrixAt(i, matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [targets]);

  const currentMatrices = useMemo(() => targets.map(t => t.clone()), [targets]);
  
  // Reusable objects to avoid GC
  const dummy = new THREE.Object3D();
  const matTarget = new THREE.Matrix4();
  const matChaos = new THREE.Matrix4();
  const posTarget = new THREE.Vector3();
  const rotTarget = new THREE.Quaternion();
  const scaleTarget = new THREE.Vector3();
  const posChaos = new THREE.Vector3();
  const rotChaos = new THREE.Quaternion();
  const scaleChaos = new THREE.Vector3();

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const isFormed = treeState === TreeState.FORMED;
    // Speed depends on state: Explosion is fast, Forming is elegant/slow
    const speed = isFormed ? 2.5 : 4.0; 
    
    for (let i = 0; i < ORNAMENT_COUNT; i++) {
        // Decompose current matrix state
        dummy.matrix.copy(currentMatrices[i]);
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);

        // Decompose target states
        matTarget.copy(targets[i]);
        matTarget.decompose(posTarget, rotTarget, scaleTarget);

        matChaos.copy(chaos[i]);
        matChaos.decompose(posChaos, rotChaos, scaleChaos);

        const destPos = isFormed ? posTarget : posChaos;
        const destRot = isFormed ? rotTarget : rotChaos;

        // Interpolate
        dummy.position.lerp(destPos, speed * delta);
        dummy.quaternion.slerp(destRot, speed * delta);
        
        // Update matrix
        dummy.updateMatrix();
        currentMatrices[i].copy(dummy.matrix);
        meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, ORNAMENT_COUNT]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial 
        color={LUXURY_COLORS.gold} 
        metalness={1} 
        roughness={0.15} 
        emissive={LUXURY_COLORS.goldDark}
        emissiveIntensity={0.2}
      />
    </instancedMesh>
  );
};