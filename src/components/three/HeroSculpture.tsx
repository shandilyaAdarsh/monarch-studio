"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface HeroSculptureProps {
  scrollProgress: number;
  className?: string;
}

/**
 * Curves an extruded wing mesh gracefully across 3D camber so it catches
 * rich studio specular highlights instead of looking like a flat cardboard cutout.
 */
function curveWingGeometry(geom: THREE.BufferGeometry, camber = 0.24, twist = 0.14) {
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.max(0, x / 2.6);
    const arch = Math.sin(nx * Math.PI * 0.82) * camber;
    const sweepZ = -Math.pow(nx, 1.8) * 0.38;
    const yTwist = y * nx * twist;
    pos.setZ(i, z + arch + sweepZ - yTwist);
  }
  geom.computeVertexNormals();
  return geom;
}

function createUpperWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.08);
  shape.bezierCurveTo(0.45, 0.62, 1.18, 1.32, 2.38, 1.48);
  shape.bezierCurveTo(2.74, 1.52, 2.86, 1.18, 2.58, 0.82);
  shape.bezierCurveTo(2.22, 0.32, 1.58, -0.04, 0.65, -0.14);
  shape.bezierCurveTo(0.28, -0.18, 0.06, -0.04, 0, 0.08);

  // Delicate architectural cutout venation
  const slots = [
    [
      [0.52, 0.3], [0.85, 0.68], [1.35, 0.96], [1.74, 0.98],
      [1.62, 0.65], [1.22, 0.38], [0.74, 0.22],
    ],
    [
      [1.42, 0.36], [1.72, 0.58], [2.1, 0.82], [2.32, 0.86],
      [2.18, 0.56], [1.85, 0.34], [1.56, 0.26],
    ],
    [
      [1.76, 1.04], [2.0, 1.19], [2.3, 1.24], [2.46, 1.16],
      [2.32, 1.0], [2.06, 0.92], [1.86, 0.95],
    ],
  ];

  slots.forEach((pts) => {
    const hole = new THREE.Path();
    hole.moveTo(pts[0][0], pts[0][1]);
    hole.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
    hole.bezierCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1], pts[6][0], pts[6][1]);
    hole.closePath();
    shape.holes.push(hole);
  });

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 4,
    bevelSize: 0.024,
    bevelThickness: 0.024,
    curveSegments: 36,
  });
  return curveWingGeometry(geom, 0.32, 0.16);
}

function createLowerWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.02);
  shape.bezierCurveTo(0.42, -0.14, 1.18, -0.22, 1.62, -0.52);
  shape.bezierCurveTo(1.86, -0.72, 1.72, -1.18, 1.24, -1.46);
  shape.bezierCurveTo(0.76, -1.72, 0.28, -1.42, 0.12, -0.92);
  shape.bezierCurveTo(0.04, -0.66, 0.0, -0.28, 0, -0.02);

  const hole1 = new THREE.Path();
  hole1.moveTo(0.46, -0.36);
  hole1.bezierCurveTo(0.8, -0.42, 1.12, -0.55, 1.26, -0.72);
  hole1.bezierCurveTo(1.06, -0.9, 0.76, -0.92, 0.5, -0.72);
  hole1.closePath();
  shape.holes.push(hole1);

  const hole2 = new THREE.Path();
  hole2.moveTo(0.4, -0.92);
  hole2.bezierCurveTo(0.64, -1.0, 0.88, -1.12, 0.96, -1.28);
  hole2.bezierCurveTo(0.72, -1.36, 0.46, -1.22, 0.36, -1.04);
  hole2.closePath();
  shape.holes.push(hole2);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 4,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    curveSegments: 32,
  });
  return curveWingGeometry(geom, -0.18, -0.12);
}

/**
 * Delicate undulating silk-wire arc instead of bulky opaque tubes.
 */
function GossamerArc({
  radius = 3.0,
  thickness = 0.012,
  phase = 0,
  tilt = 0.3,
  color = "#c8ccd2",
  scrollProgress = 0,
  emissive = "#000000",
  emissiveIntensity = 0,
}: {
  radius?: number;
  thickness?: number;
  phase?: number;
  tilt?: number;
  color?: string;
  scrollProgress?: number;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geom = useMemo(() => new THREE.TorusGeometry(radius, thickness, 12, 160), [radius, thickness]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    meshRef.current.rotation.x = tilt + Math.sin(t * 0.25 + phase) * 0.14 + scrollProgress * 0.48;
    meshRef.current.rotation.y = t * 0.12 + phase + scrollProgress * 1.1;
    meshRef.current.rotation.z = Math.cos(t * 0.18 + phase) * 0.12;
  });

  useEffect(() => () => geom.dispose(), [geom]);

  return (
    <mesh ref={meshRef} geometry={geom}>
      <meshPhysicalMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={0.96}
        roughness={0.14}
        clearcoat={1}
        transparent
        opacity={0.78}
      />
    </mesh>
  );
}

function MonarchCore({ scrollProgress }: { scrollProgress: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftUpperRef = useRef<THREE.Group>(null);
  const rightUpperRef = useRef<THREE.Group>(null);
  const leftLowerRef = useRef<THREE.Group>(null);
  const rightLowerRef = useRef<THREE.Group>(null);
  const { pointer, viewport } = useThree();

  // Responsive framing so the ENTIRE winged sculpture sits cleanly inside
  // desktop (1440px), tablet (768px), AND mobile (390px) viewports!
  const responsiveScale = useMemo(() => {
    if (viewport.width < 4.5) return 0.39; // mobile — full wings fit cleanly inside 390px
    if (viewport.width < 7.2) return 0.66; // tablet
    return 0.88; // desktop
  }, [viewport.width]);

  const yOffset = viewport.width < 4.5 ? 0.58 : viewport.width < 7.2 ? 0.55 : 0.42;

  const upperWingGeom = useMemo(() => createUpperWingGeometry(), []);
  const lowerWingGeom = useMemo(() => createLowerWingGeometry(), []);

  const veinLeft = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.08, 0.08),
      new THREE.Vector3(0.85, 0.52, 0.34),
      new THREE.Vector3(1.82, 0.96, 0.14),
      new THREE.Vector3(2.54, 1.32, -0.26),
    ]);
    return new THREE.TubeGeometry(c, 32, 0.015, 8, false);
  }, []);

  const antennaLeft = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.42, 0.06),
      new THREE.Vector3(-0.18, 0.86, 0.14),
      new THREE.Vector3(-0.4, 1.24, 0.22),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.013, 8, false);
  }, []);

  const antennaRight = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 0.42, 0.06),
      new THREE.Vector3(0.18, 0.86, 0.14),
      new THREE.Vector3(0.4, 1.24, 0.22),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.013, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      upperWingGeom.dispose();
      lowerWingGeom.dispose();
      veinLeft.dispose();
      antennaLeft.dispose();
      antennaRight.dispose();
    };
  }, [upperWingGeom, lowerWingGeom, veinLeft, antennaLeft, antennaRight]);

  const smoothedPointer = useRef({ x: 0, y: 0 });
  const smoothedScroll = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    smoothedPointer.current.x = THREE.MathUtils.lerp(smoothedPointer.current.x, pointer.x, dt * 3.5);
    smoothedPointer.current.y = THREE.MathUtils.lerp(smoothedPointer.current.y, pointer.y, dt * 3.5);
    smoothedScroll.current = THREE.MathUtils.lerp(smoothedScroll.current, scrollProgress, dt * 4);

    const sp = smoothedScroll.current;
    // Dynamic graceful dihedral wing angle so chrome faces ALWAYS catch dramatic light
    const flapBase = 0.44 + Math.sin(t * 1.05) * 0.16;
    const flap = Math.max(0.18, flapBase - sp * 0.24);

    if (leftUpperRef.current && rightUpperRef.current) {
      rightUpperRef.current.rotation.y = -flap;
      leftUpperRef.current.rotation.y = flap;
      rightUpperRef.current.rotation.z = 0.08 + Math.sin(t * 1.05) * 0.03;
      leftUpperRef.current.rotation.z = -(0.08 + Math.sin(t * 1.05) * 0.03);
    }
    if (leftLowerRef.current && rightLowerRef.current) {
      const lowerFlap = flap * 0.85 + Math.sin(t * 1.05 - 0.38) * 0.1;
      rightLowerRef.current.rotation.y = -lowerFlap;
      leftLowerRef.current.rotation.y = lowerFlap;
    }

    if (groupRef.current) {
      groupRef.current.rotation.y =
        -0.18 + Math.sin(t * 0.32) * 0.24 + smoothedPointer.current.x * 0.42 + sp * Math.PI * 0.65;
      groupRef.current.rotation.x =
        0.16 + smoothedPointer.current.y * 0.24 + sp * 0.35;
      groupRef.current.rotation.z = -0.06 + Math.sin(t * 0.22) * 0.05;
      groupRef.current.position.y = yOffset + Math.sin(t * 0.72) * 0.1 + sp * 0.55;
      groupRef.current.scale.setScalar(responsiveScale * THREE.MathUtils.lerp(1, 1.12, sp));
    }
  });

  return (
    <group>
      <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.22}>
        <group ref={groupRef}>
          {/* Segmented Machined Thorax */}
          <mesh position={[0, 0.1, 0.06]}>
            <capsuleGeometry args={[0.095, 0.54, 16, 32]} />
            <meshPhysicalMaterial
              color="#d4d8de"
              metalness={1}
              roughness={0.08}
              clearcoat={1}
              envMapIntensity={2.2}
            />
          </mesh>
          <mesh position={[0, -0.5, 0.02]}>
            <capsuleGeometry args={[0.064, 0.6, 16, 32]} />
            <meshPhysicalMaterial
              color="#2b2d33"
              metalness={0.95}
              roughness={0.16}
              clearcoat={1}
              envMapIntensity={1.8}
            />
          </mesh>
          {/* Glowing Acid-Lime Core Seam */}
          <mesh position={[0, 0.12, 0.145]}>
            <capsuleGeometry args={[0.014, 0.46, 8, 16]} />
            <meshStandardMaterial
              color="#c8ff00"
              emissive="#c8ff00"
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>

          {/* Ribbed metallic collars */}
          {[-0.22, -0.04, 0.14, 0.3].map((y, i) => (
            <mesh key={i} position={[0, y, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.098 - i * 0.004, 0.012, 10, 32]} />
              <meshPhysicalMaterial color="#eef0f4" metalness={1} roughness={0.08} envMapIntensity={2.2} />
            </mesh>
          ))}

          {/* Antennae */}
          <mesh geometry={antennaLeft}>
            <meshPhysicalMaterial color="#eef0f4" metalness={1} roughness={0.08} envMapIntensity={2.2} />
          </mesh>
          <mesh geometry={antennaRight}>
            <meshPhysicalMaterial color="#eef0f4" metalness={1} roughness={0.08} envMapIntensity={2.2} />
          </mesh>
          <mesh position={[-0.4, 1.24, 0.22]}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={2.4} toneMapped={false} />
          </mesh>
          <mesh position={[0.4, 1.24, 0.22]}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={2.4} toneMapped={false} />
          </mesh>

          {/* Upper Right Wing */}
          <group ref={rightUpperRef} position={[0.06, 0.06, 0]}>
            <mesh geometry={upperWingGeom}>
              <meshPhysicalMaterial
                color="#e9edf2"
                metalness={0.98}
                roughness={0.07}
                clearcoat={1}
                clearcoatRoughness={0.04}
                iridescence={0.72}
                iridescenceIOR={1.6}
                envMapIntensity={2.2}
              />
            </mesh>
            <mesh geometry={veinLeft}>
              <meshPhysicalMaterial color="#ffffff" metalness={1} roughness={0.06} envMapIntensity={2.4} />
            </mesh>
          </group>

          {/* Upper Left Wing */}
          <group ref={leftUpperRef} position={[-0.06, 0.06, 0]}>
            <mesh geometry={upperWingGeom} scale={[-1, 1, 1]}>
              <meshPhysicalMaterial
                color="#e9edf2"
                metalness={0.98}
                roughness={0.07}
                clearcoat={1}
                clearcoatRoughness={0.04}
                iridescence={0.72}
                iridescenceIOR={1.6}
                envMapIntensity={2.2}
              />
            </mesh>
            <mesh geometry={veinLeft} scale={[-1, 1, 1]}>
              <meshPhysicalMaterial color="#ffffff" metalness={1} roughness={0.06} envMapIntensity={2.4} />
            </mesh>
          </group>

          {/* Lower Right Wing */}
          <group ref={rightLowerRef} position={[0.05, -0.06, -0.04]}>
            <mesh geometry={lowerWingGeom}>
              <meshPhysicalMaterial
                color="#b8bec8"
                metalness={0.98}
                roughness={0.11}
                clearcoat={1}
                iridescence={0.55}
                iridescenceIOR={1.45}
                envMapIntensity={2.0}
              />
            </mesh>
          </group>

          {/* Lower Left Wing */}
          <group ref={leftLowerRef} position={[-0.05, -0.06, -0.04]}>
            <mesh geometry={lowerWingGeom} scale={[-1, 1, 1]}>
              <meshPhysicalMaterial
                color="#b8bec8"
                metalness={0.98}
                roughness={0.11}
                clearcoat={1}
                iridescence={0.55}
                iridescenceIOR={1.45}
                envMapIntensity={2.0}
              />
            </mesh>
          </group>

          {/* Precision Orbital Hairline Gyro Rings */}
          <GossamerArc radius={2.65} thickness={0.008} phase={0.3} tilt={1.18} color="#f2efe9" scrollProgress={scrollProgress} />
          <GossamerArc
            radius={3.05}
            thickness={0.006}
            phase={2.1}
            tilt={0.78}
            color="#c8ff00"
            emissive="#c8ff00"
            emissiveIntensity={scrollProgress > 0.25 ? 1.2 : 0.45}
            scrollProgress={scrollProgress}
          />
        </group>
      </Float>

      {/* Atmospheric Silver & Acid Dust */}
      <Sparkles count={56} scale={[8, 5, 4]} size={1.5} speed={0.2} opacity={0.42} color="#f2efe9" />
      <Sparkles count={14} scale={[5.5, 4, 3]} size={2.2} speed={0.32} opacity={0.7} color="#c8ff00" />
    </group>
  );
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function HeroSculpture({ scrollProgress, className = "" }: HeroSculptureProps) {
  const [canRender, setCanRender] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      setCanRender(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setCanRender(false);
    }
  }, []);

  const fallback = (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="h-56 w-56 rounded-full border border-bone/15 bg-gradient-to-tr from-obsidian via-charcoal to-silver/20 blur-[1px]" />
    </div>
  );

  if (!canRender) return fallback;

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className={`relative h-full w-full ${className}`} aria-hidden="true">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.25, 8.2], fov: 36 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.32,
          }}
        >
          <ambientLight intensity={0.42} />
          <directionalLight position={[6, 8, 7]} intensity={2.8} color="#ffffff" />
          <directionalLight position={[-7, 3, 5]} intensity={1.8} color="#dce3ee" />
          <directionalLight position={[0, -5, 4]} intensity={1.2} color="#b9bcc2" />
          <pointLight position={[3.2, 1.8, 3.0]} intensity={4.0} color="#c8ff00" distance={11} />
          <pointLight position={[-3.4, -1.2, 2.5]} intensity={2.8} color="#ffffff" distance={10} />

          {/* High-contrast photographic studio softbox environment for authentic liquid chrome */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={5.0} position={[0, 7, 3]} scale={[14, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={3.8} position={[-7, 2, 4]} scale={[3.5, 10, 1]} color="#e8edf5" rotation={[0, Math.PI / 2.6, 0]} />
            <Lightformer form="rect" intensity={4.2} position={[7, 0, 3]} scale={[2.5, 10, 1]} color="#c8ff00" rotation={[0, -Math.PI / 2.6, 0]} />
            <Lightformer form="ring" intensity={2.6} position={[0, 0, -6]} scale={[10, 10, 1]} color="#9098a8" />
            <Lightformer form="rect" intensity={2.2} position={[0, -6, 2]} scale={[12, 3, 1]} color="#555b66" rotation={[-Math.PI / 2, 0, 0]} />
          </Environment>

          <MonarchCore scrollProgress={scrollProgress} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
