import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Experience } from './components/Experience';
import { GestureController } from './components/GestureController';
import { TreeState } from './types';

export default function App() {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.FORMED);
  const [handPos, setHandPos] = useState({ x: 0, y: 0 });

  const handleGestureUpdate = (newState: TreeState, x: number, y: number) => {
    // Only update if changed to avoid jitter, though React handles this well
    setTreeState(newState);
    setHandPos({ x, y });
  };

  return (
    <div className="relative w-full h-screen bg-luxury-dark selection:bg-luxury-gold selection:text-luxury-dark">
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 z-10 flex flex-col items-center pointer-events-none">
        <h1 className="text-4xl md:text-6xl font-serif text-luxury-gold tracking-widest uppercase drop-shadow-[0_0_10px_rgba(255,215,0,0.5)] text-center">
          The Grand Christmas
        </h1>
        <div className="w-32 h-1 bg-gradient-to-r from-transparent via-luxury-gold to-transparent mt-4 mb-2"></div>
        <p className="text-luxury-silver font-sans text-sm tracking-[0.2em] uppercase opacity-80 text-center">
          Interactive Holiday Experience
        </p>
      </div>

      <div className="absolute bottom-8 left-8 z-10 pointer-events-none text-white/50 font-sans text-xs max-w-md">
        <p className="mb-2"><strong className="text-luxury-gold">GESTURE CONTROLS:</strong></p>
        <ul className="list-disc pl-4 space-y-1">
          <li><span className="text-white">OPEN HAND:</span> Unleash Chaos (Explode Tree)</li>
          <li><span className="text-white">CLOSED FIST:</span> Restore Order (Form Tree)</li>
          <li><span className="text-white">MOVE HAND:</span> Rotate Camera Perspective</li>
        </ul>
      </div>

      {/* 3D Scene */}
      <Canvas 
        shadows 
        dpr={[1, 2]} 
        gl={{ antialias: false, toneMappingExposure: 1.5 }}
      >
        <Suspense fallback={null}>
            <Experience treeState={treeState} handPos={handPos} />
        </Suspense>
      </Canvas>
      <Loader 
        containerStyles={{ background: '#050a05' }} 
        innerStyles={{ width: '200px', height: '2px', background: '#333' }}
        barStyles={{ background: '#FFD700', height: '2px' }}
        dataStyles={{ color: '#FFD700', fontFamily: '"Playfair Display", serif' }}
      />

      {/* Input Controller */}
      <GestureController onUpdate={handleGestureUpdate} />
    </div>
  );
}
