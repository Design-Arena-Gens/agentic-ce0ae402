"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
type GarmentModelProps = {
  devicePixelRatio: number;
};

function buildLatheProfile(
  sections: Array<[number, number]>
): THREE.Vector2[] {
  return sections.map(([x, y]) => new THREE.Vector2(x, y));
}

function createFabricTexture(dpr: number) {
  if (typeof window === "undefined") return undefined;
  const size = 2048;
  const data = new Uint8Array(size * size * 4);
  const palette = [
    [28, 54, 67],
    [34, 67, 82],
    [44, 86, 99],
    [26, 74, 92]
  ];

  for (let y = 0; y < size; y++) {
    const stripe = Math.sin((y / size) * Math.PI * 16) * 0.5 + 0.5;
    const colorRow = palette[(y >> 5) % palette.length];
    for (let x = 0; x < size; x++) {
      const offset = (y * size + x) * 4;
      const weave = Math.sin(((x + y * 0.35) / size) * Math.PI * 24);
      const shade = 0.62 + weave * 0.18 + stripe * 0.14;
      data[offset] = Math.min(
        255,
        colorRow[0] * shade + (1 - shade) * 8
      );
      data[offset + 1] = Math.min(
        255,
        colorRow[1] * shade + (1 - shade) * 10
      );
      data[offset + 2] = Math.min(
        255,
        colorRow[2] * shade + (1 - shade) * 12
      );
      data[offset + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(
    data,
    size,
    size,
    THREE.RGBAFormat,
    THREE.UnsignedByteType
  );
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.35);
  texture.anisotropy = Math.min(16, dpr * 4);
  texture.needsUpdate = true;
  texture.flipY = false;
  return texture;
}

function useGarmentMaterials(dpr: number) {
  return useMemo(() => {
    const fabric = createFabricTexture(dpr);
    const parkaMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#3a6c84"),
      map: fabric,
      sheen: 0.5,
      sheenColor: new THREE.Color("#b3d2f1"),
      sheenRoughness: 0.4,
      roughness: 0.45,
      metalness: 0.18,
      clearcoat: 0.4,
      clearcoatRoughness: 0.35,
      normalScale: new THREE.Vector2(0.6, 0.45)
    });

    const accentMaterial = new THREE.MeshPhysicalMaterial({
      color: "#1b2c36",
      roughness: 0.22,
      metalness: 0.75,
      clearcoat: 0.6
    });

    const pipingMaterial = new THREE.MeshStandardMaterial({
      color: "#8de1d6",
      emissive: "#3cd6c2",
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.55
    });

    const bootsMaterial = new THREE.MeshStandardMaterial({
      color: "#0f1a23",
      roughness: 0.3,
      metalness: 0.4
    });

    return {
      parkaMaterial,
      accentMaterial,
      pipingMaterial,
      bootsMaterial
    };
  }, [dpr]);
}

export default function GarmentModel({ devicePixelRatio }: GarmentModelProps) {
  const group = useRef<THREE.Group>(null!);
  const rig = useRef<THREE.Group>(null!);
  const runway = useRef<THREE.Mesh>(null!);

  const materials = useGarmentMaterials(devicePixelRatio);

  const torsoGeometry = useMemo(() => {
    const profile = buildLatheProfile([
      [0.0, -1.1],
      [0.33, -1.05],
      [0.44, -0.8],
      [0.52, -0.25],
      [0.56, 0.45],
      [0.5, 1.05],
      [0.3, 1.32],
      [0.28, 1.5],
      [0.19, 1.72],
      [0.05, 1.82]
    ]);
    return new THREE.LatheGeometry(profile, 72);
  }, []);

  const hoodGeometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.68, 64, 48, 0, Math.PI * 2, 0, Math.PI / 1.6);
    geo.translate(0, 1.62, 0.06);
    return geo;
  }, []);

  const sleeveGeometry = useMemo(() => {
    const shape = buildLatheProfile([
      [0.0, -0.65],
      [0.32, -0.62],
      [0.36, -0.3],
      [0.34, 0.25],
      [0.27, 0.65],
      [0.15, 0.78],
      [0.04, 0.85]
    ]);
    const geo = new THREE.LatheGeometry(shape, 64);
    geo.rotateZ(Math.PI / 2.4);
    return geo;
  }, []);

  const pantGeometry = useMemo(() => {
    const path = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0.98, 0),
        new THREE.Vector3(0, 0.42, 0.04),
        new THREE.Vector3(0, -0.44, 0.08),
        new THREE.Vector3(0, -1.42, 0.04)
      ],
      false,
      "centripetal"
    );
    const geo = new THREE.TubeGeometry(path, 64, 0.28, 48, false);
    geo.translate(0, -0.1, 0);
    return geo;
  }, []);

  const bootGeometries = useMemo(() => {
    const base = new THREE.CylinderGeometry(0.3, 0.36, 0.36, 54, 1, true);
    const toe = new THREE.SphereGeometry(0.32, 42, 30, 0, Math.PI, 0, Math.PI / 1.1);
    toe.rotateX(Math.PI / 2);
    toe.translate(0, -0.08, 0.3);
    const sole = new THREE.TorusGeometry(0.25, 0.08, 32, 64);
    sole.rotateX(Math.PI / 2);
    sole.translate(0, -0.18, 0.05);
    return { base, toe, sole };
  }, []);

  const pipingGeometry = useMemo(() => {
    const path = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 1.44, 0.26),
        new THREE.Vector3(0.32, 1.2, 0.28),
        new THREE.Vector3(0.45, 0.35, 0.26),
        new THREE.Vector3(0.38, -0.6, 0.2),
        new THREE.Vector3(0.12, -0.95, 0.14)
      ]
    );
    return new THREE.TubeGeometry(path, 60, 0.02, 18, false);
  }, []);

  const harnessGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segments = 36;
    const radiusX = 0.54;
    const radiusY = 0.65;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(Math.cos(angle) * radiusX, Math.sin(angle) * 0.24 + 0.35, Math.sin(angle) * radiusY)
      );
    }
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts, true),
      128,
      0.028,
      32,
      true
    );
  }, []);

  const runwayGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(10, 24, 1, 1);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const runwayMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0c101a",
        roughness: 0.6,
        metalness: 0.2,
        emissive: "#112034",
        emissiveIntensity: 0.5
      }),
    []
  );

  const haloMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0e1726",
        emissive: "#1f3a5c",
        emissiveIntensity: 1.25,
        roughness: 0.4,
        metalness: 0.65
      }),
    []
  );

  const wallMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#05070f",
        emissive: "#0f172a",
        roughness: 0.78,
        metalness: 0.24,
        side: THREE.DoubleSide
      }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (group.current) {
      const cycle = 22;
      const phase = t % cycle;
      const forwardLength = 8;
      const turnaroundZ = 1.6;

      let positionZ = -forwardLength / 2 + (phase / cycle) * forwardLength;
      let rotationY = 0;

      if (phase < 8) {
        positionZ = THREE.MathUtils.lerp(-forwardLength / 2, turnaroundZ, phase / 8);
        rotationY = THREE.MathUtils.damp(
          group.current.rotation.y,
          Math.sin(t * 0.6) * 0.08,
          4,
          delta
        );
      } else if (phase < 11) {
        const p = (phase - 8) / 3;
        rotationY = THREE.MathUtils.lerp(0, Math.PI, p);
        positionZ = turnaroundZ;
      } else if (phase < 19) {
        const p = (phase - 11) / 8;
        positionZ = THREE.MathUtils.lerp(turnaroundZ, -forwardLength / 2, p);
        rotationY = Math.PI + Math.sin(t * 0.52) * 0.05;
      } else {
        const p = (phase - 19) / 3;
        rotationY = THREE.MathUtils.lerp(Math.PI, Math.PI * 2, p);
        positionZ = -forwardLength / 2;
      }

      group.current.position.z = THREE.MathUtils.damp(
        group.current.position.z,
        positionZ,
        4,
        delta
      );
      group.current.rotation.y = rotationY;
      group.current.position.y = Math.sin(t * 2.4) * 0.02 - 0.4;
    }

    if (rig.current) {
      rig.current.rotation.z = Math.sin(t * 1.5) * 0.015;
      rig.current.position.x = Math.sin(t * 0.65) * 0.06;
      rig.current.position.y = Math.sin(t * 1.2) * 0.05;
    }

    if (runway.current) {
      const mat = runway.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.4 + Math.sin(t * 1.1) * 0.12;
    }

    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      2.8 + Math.sin(t * 0.45) * 0.1,
      3,
      delta
    );
    state.camera.lookAt(0, 0.6, 0);
  });

  return (
    <group>
      <group ref={group} position={[0, -0.4, 0]} castShadow receiveShadow>
        <group ref={rig}>
          <mesh geometry={torsoGeometry} material={materials.parkaMaterial} castShadow receiveShadow />
          <mesh geometry={hoodGeometry} material={materials.parkaMaterial} castShadow receiveShadow />
          <mesh
            geometry={sleeveGeometry}
            material={materials.parkaMaterial}
            castShadow
            receiveShadow
            position={[0.82, 0.6, 0]}
            rotation={[0.12, 0.08, Math.PI / 16]}
          />
          <mesh
            geometry={sleeveGeometry}
            material={materials.parkaMaterial}
            castShadow
            receiveShadow
            position={[-0.82, 0.6, 0]}
            rotation={[0.12, -0.08, -Math.PI / 16]}
          />
          <mesh
            geometry={pantGeometry}
            material={materials.parkaMaterial}
            castShadow
            receiveShadow
            position={[0.38, -0.18, 0]}
          />
          <mesh
            geometry={pantGeometry}
            material={materials.parkaMaterial}
            castShadow
            receiveShadow
            position={[-0.38, -0.18, 0]}
          />
          <group position={[0.38, -1.64, 0.02]}>
            <mesh
              geometry={bootGeometries.base}
              material={materials.bootsMaterial}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={bootGeometries.sole}
              material={materials.bootsMaterial}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={bootGeometries.toe}
              material={materials.bootsMaterial}
              castShadow
              receiveShadow
            />
          </group>
          <group position={[-0.38, -1.64, 0.02]}>
            <mesh
              geometry={bootGeometries.base}
              material={materials.bootsMaterial}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={bootGeometries.sole}
              material={materials.bootsMaterial}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={bootGeometries.toe}
              material={materials.bootsMaterial}
              castShadow
              receiveShadow
            />
          </group>
          <mesh
            geometry={pipingGeometry}
            material={materials.pipingMaterial}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={harnessGeometry}
            material={materials.accentMaterial}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={pipingGeometry}
            material={materials.pipingMaterial}
            castShadow
            receiveShadow
            rotation={[0, Math.PI, 0]}
          />
          <mesh
            geometry={new THREE.CylinderGeometry(0.22, 0.22, 0.12, 32)}
            material={materials.accentMaterial}
            castShadow
            receiveShadow
            position={[0, -1.28, 0.18]}
          />
          <mesh
            geometry={new THREE.BoxGeometry(0.2, 0.9, 0.05, 4, 12, 1)}
            material={materials.accentMaterial}
            castShadow
            receiveShadow
            position={[0, -0.2, 0.32]}
          />
          <mesh
            geometry={new THREE.CapsuleGeometry(0.06, 1.6, 12, 24)}
            material={materials.pipingMaterial}
            castShadow
            receiveShadow
            position={[0.56, 0.18, 0.26]}
            rotation={[0, 0, Math.PI / 2.6]}
          />
          <mesh
            geometry={new THREE.CapsuleGeometry(0.06, 1.6, 12, 24)}
            material={materials.pipingMaterial}
            castShadow
            receiveShadow
            position={[-0.56, 0.18, 0.26]}
            rotation={[0, 0, -Math.PI / 2.6]}
          />
        </group>
      </group>
      <group position={[0, -0.95, 0]}>
        <mesh
          geometry={runwayGeometry}
          ref={runway}
          receiveShadow
          material={runwayMaterial}
        />
        <mesh
          position={[0, -0.01, 0]}
          receiveShadow
          castShadow
          geometry={new THREE.RingGeometry(4.6, 4.68, 64)}
          material={haloMaterial}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        <mesh
          geometry={new THREE.CylinderGeometry(5.2, 6, 0.6, 64, 1, true)}
          material={wallMaterial}
          position={[0, -0.3, 0]}
          receiveShadow
        />
        <spotLight
          position={[3.2, 4.4, 2.8]}
          angle={0.5}
          intensity={1.6}
          penumbra={0.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <spotLight
          position={[-3.6, 4.8, 2.2]}
          angle={0.52}
          intensity={1.5}
          penumbra={0.35}
          castShadow
          color="#86fff1"
        />
        <spotLight
          position={[2.4, 4.6, -3.6]}
          angle={0.62}
          intensity={1.4}
          penumbra={0.4}
          castShadow
          color="#7fa3ff"
        />
        <directionalLight
          position={[0, 6.2, -0.4]}
          intensity={1.6}
          color="#cde8ff"
        />
      </group>
    </group>
  );
}
