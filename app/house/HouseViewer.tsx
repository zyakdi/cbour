"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, useGLTF } from "@react-three/drei";

function House() {
  const { scene } = useGLTF("/house.glb");
  
  return <primitive object={scene} scale={0.004} />;
}

export default function HouseViewer() {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas camera={{ position: [10, 8, 10], fov: 50 }}>
        <ambientLight intensity={2} />
        <directionalLight position={[10, 20, 10]} intensity={3} />
        <Environment preset="city" />
        <House />
        <OrbitControls />
      </Canvas>
    </div>
  );
}