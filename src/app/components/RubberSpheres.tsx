"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type SphereBody = {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
};

const sphereColors = ["#f1f1f1", "#c9c9c9", "#a4a4a4", "#dedede"];

function SphereLabel({ label }: { label: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 160;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to create a texture for a technology label.");

    const fontSize = Math.min(54, Math.floor(400 / label.length));
    context.font = `600 ${fontSize}px Arial`;
    context.fillStyle = "#111";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, canvas.width / 2, canvas.height / 2, 460);

    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, [label]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[0, 0, 0.52]}>
      <planeGeometry args={[0.94, 0.3]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function SphereField({ labels }: { labels: readonly string[] }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const bodies = useMemo<SphereBody[]>(
    () =>
      labels.map((_, index) => ({
        position: new THREE.Vector3(
          Math.sin(index * 9.7) * 0.12,
          Math.cos(index * 4.3) * 0.12,
          0,
        ),
        velocity: new THREE.Vector3(),
      })),
    [labels],
  );
  const pointer = useMemo(() => new THREE.Vector3(), []);
  const direction = useMemo(() => new THREE.Vector3(), []);
  const prefersReducedMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useFrame((state, delta) => {
    const frameDelta = Math.min(delta, 1 / 30);
    const columns = viewport.width < 6 ? 3 : 4;
    const rows = Math.ceil(labels.length / columns);
    const gapX = Math.min(viewport.width * 0.2, 1.4);
    const gapY = Math.min(viewport.height * 0.27, 1.08);

    pointer.set(
      state.pointer.x * viewport.width * 0.5,
      state.pointer.y * viewport.height * 0.5,
      0,
    );

    bodies.forEach((body, index) => {
      const group = refs.current[index];
      if (!group) return;

      const row = Math.floor(index / columns);
      const col = index % columns;
      const rowLength = Math.min(columns, labels.length - row * columns);
      const targetX = (col - (rowLength - 1) / 2) * gapX;
      const targetY = ((rows - 1) / 2 - row) * gapY;

      if (!prefersReducedMotion) {
        body.velocity.x += (targetX - body.position.x) * frameDelta * 1.8;
        body.velocity.y += (targetY - body.position.y) * frameDelta * 1.8;
        direction.set(
          body.position.x - pointer.x,
          body.position.y - pointer.y,
          0,
        );
        const distance = direction.length();
        if (distance < 1.55 && distance > 0.001) {
          body.velocity.addScaledVector(
            direction.normalize(),
            (1.55 - distance) * frameDelta * 8,
          );
        }
        body.velocity.multiplyScalar(Math.pow(0.86, frameDelta * 60));
        body.position.addScaledVector(body.velocity, frameDelta * 60);
      } else {
        body.position.set(targetX, targetY, 0);
      }

      group.position.copy(body.position);
      group.rotation.y = THREE.MathUtils.damp(
        group.rotation.y,
        prefersReducedMotion ? 0 : state.pointer.x * 0.14,
        3,
        frameDelta,
      );
      group.rotation.x = THREE.MathUtils.damp(
        group.rotation.x,
        prefersReducedMotion ? 0 : -state.pointer.y * 0.12,
        3,
        frameDelta,
      );
    });

    if (prefersReducedMotion) return;
    const minimumDistance = 1.02;
    for (let first = 0; first < bodies.length; first += 1) {
      for (let second = first + 1; second < bodies.length; second += 1) {
        const a = bodies[first].position;
        const b = bodies[second].position;
        direction.set(a.x - b.x, a.y - b.y, 0);
        const distance = direction.length();
        if (distance >= minimumDistance) continue;
        if (distance < 0.001) direction.set(1, 0, 0);
        direction.normalize();
        const push = (minimumDistance - distance) * 0.5;
        a.addScaledVector(direction, push);
        b.addScaledVector(direction, -push);
      }
    }
  });

  return (
    <>
      {labels.map((label, index) => (
        <group
          key={label}
          ref={(element) => {
            refs.current[index] = element;
          }}
        >
          <mesh>
            <sphereGeometry args={[0.5, 32, 32]} />
            <meshPhysicalMaterial
              color={sphereColors[index % sphereColors.length]}
              roughness={0.25}
              metalness={0.08}
              clearcoat={0.8}
              clearcoatRoughness={0.2}
            />
          </mesh>
          <SphereLabel label={label} />
        </group>
      ))}
    </>
  );
}

export default function RubberSpheres({
  labels,
}: {
  labels: readonly string[];
}) {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Canvas
        className="block h-full w-full"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 11], fov: 34 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 6, 8]} intensity={3} />
        <pointLight position={[-5, -4, 5]} intensity={0.9} color="#cfcfcf" />
        <SphereField labels={labels} />
      </Canvas>
    </div>
  );
}
