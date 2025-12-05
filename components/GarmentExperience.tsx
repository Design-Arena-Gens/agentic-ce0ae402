"use client";

import { Suspense, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  AccumulativeShadows,
  Center,
  ContactShadows,
  Environment,
  OrbitControls,
  PerspectiveCamera,
  Stage,
  useProgress
} from "@react-three/drei";
import GarmentModel from "./GarmentModel";
import * as THREE from "three";

function Loader() {
  const { progress } = useProgress();
  return (
    <mesh>
      <planeGeometry args={[2, 0.2]} />
      <meshBasicMaterial transparent opacity={0}>
        {progress}
      </meshBasicMaterial>
    </mesh>
  );
}

export default function GarmentExperience() {
  const [dpr, setDpr] = useState(1);
  const toneMapping = useMemo(
    () => ({
      output: THREE.ACESFilmicToneMapping
    }),
    []
  );

  return (
    <Canvas
      shadows
      gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: toneMapping.output }}
      onCreated={(state) => {
        setDpr(state.viewport.dpr);
        state.gl.setClearColor(new THREE.Color("#05070f"));
      }}
    >
      <PerspectiveCamera
        makeDefault
        fov={32}
        position={[5.2, 2.4, 7.4]}
        near={0.1}
        far={100}
      />
      <color attach="background" args={["#05070f"]} />
      <fog attach="fog" args={["#0b1120", 12, 32]} />
      <Suspense fallback={<Loader />}>
        <Stage
          intensity={1.25}
          environment="studio"
          shadows={{ type: "accumulative", bias: -0.001 }}
          adjustCamera={false}
        >
          <Center top>
            <GarmentModel devicePixelRatio={dpr} />
          </Center>
        </Stage>
      </Suspense>
      <Environment preset="city" resolution={1024} />
      <ContactShadows
        position={[0, -1.02, 0]}
        opacity={0.85}
        width={12}
        height={12}
        blur={2.2}
        far={12}
        frames={1}
      />
      <AccumulativeShadows
        temporal
        frames={90}
        color="black"
        colorBlend={0.5}
        alphaTest={0.85}
        scale={12}
        position={[0, -0.95, 0]}
      >
        <ambientLight intensity={0.08} />
      </AccumulativeShadows>
      <OrbitControls
        enablePan={false}
        maxPolarAngle={Math.PI / 1.9}
        minPolarAngle={Math.PI / 3.2}
        autoRotate
        autoRotateSpeed={0.6}
        enableDamping
        dampingFactor={0.07}
      />
    </Canvas>
  );
}
