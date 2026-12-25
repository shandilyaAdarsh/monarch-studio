"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, ContactShadows, Html } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { RotateCcw, Pause, Play, Eye, Layers } from "lucide-react";
import type { ModelPreset } from "@/lib/types";
import { cn } from "@/lib/utils";

type MaterialMode = "chrome" | "matte" | "carbon" | "iridescent";

const COLORWAYS = [
  { id: "chrome", name: "Liquid Silver", hex: "#e4e8ee" },
  { id: "obsidian", name: "Obsidian Carbon", hex: "#23252b" },
  { id: "bone", name: "Warm Bone", hex: "#e8e2d6" },
  { id: "acid", name: "Acid Pulse", hex: "#c8ff00" },
] as const;

const MATERIALS: { id: MaterialMode; label: string; metalness: number; roughness: number; clearcoat: number; iridescence: number }[] = [
  { id: "chrome", label: "Brushed Chrome", metalness: 0.98, roughness: 0.1, clearcoat: 1, iridescence: 0.3 },
  { id: "matte", label: "Matte Technical", metalness: 0.22, roughness: 0.68, clearcoat: 0.12, iridescence: 0 },
  { id: "carbon", label: "Lacquer Shell", metalness: 0.72, roughness: 0.18, clearcoat: 1, iridescence: 0.15 },
  { id: "iridescent", label: "Prism Weave", metalness: 0.88, roughness: 0.12, clearcoat: 1, iridescence: 0.95 },
];

const HOTSPOTS: Record<ModelPreset, { pos: [number, number, number]; label: string; spec: string }[]> = {
  "carapace-shell": [
    { pos: [0.95, 0.42, 0.42], label: "Segmented Armor", spec: "3-Piece Anodized Plate" },
    { pos: [-1.1, 0.95, 0.08], label: "Roller Buckle", spec: "CNC Milled Steel Lock" },
    { pos: [0.1, -0.58, 0.52], label: "Chassis Seam", spec: "Acid-Bonded Gusset" },
  ],
  "monarch-wing": [
    { pos: [1.32, 0.78, 0.22], label: "Cambered Blade", spec: "Curved Alloy Relief" },
    { pos: [0, 0.16, 0.28], label: "Core Spine", spec: "Articulated Acid Inlay" },
    { pos: [-1.05, -0.82, 0.16], label: "Counter-Wing", spec: "Balanced Steel Frame" },
  ],
  "visor-sculpture": [
    { pos: [0, 0.14, 1.15], label: "Optical Shield", spec: "Curved UV400 Mirror" },
    { pos: [1.15, 0.46, 0.22], label: "Brow Rail", spec: "Milled Titanium Bar" },
    { pos: [-1.25, 0.05, -0.85], label: "Temple Arm", spec: "Spring-Tension Hinge" },
  ],
  "monolith-boot": [
    { pos: [-0.25, 1.05, 0.28], label: "Upper Shaft", spec: "Full-Grain Matte Calf" },
    { pos: [1.12, -0.96, 0.35], label: "Lug Tread", spec: "55mm Sculpted Sole" },
    { pos: [-1.28, -0.26, -0.1], label: "Heel Cage", spec: "Brushed Steel Stabilizer" },
  ],
};

/**
 * Architectural studio turntable ring with subtle degree marks.
 */
function StudioPedestal() {
  const ticks = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), []);
  return (
    <group position={[0, -1.28, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.67, 96]} />
        <meshBasicMaterial color="#b9bcc2" transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.115, 96]} />
        <meshBasicMaterial color="#c8ff00" transparent opacity={0.22} />
      </mesh>
      {ticks.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 1.88, 0.002, Math.sin(angle) * 1.88]}
          rotation={[0, -angle, 0]}
        >
          <boxGeometry args={[i % 6 === 0 ? 0.18 : 0.08, 0.005, 0.014]} />
          <meshBasicMaterial color={i % 6 === 0 ? "#c8ff00" : "#8d9098"} transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Re-engineered sculpted faceted crossbody armor bag (NO giant grey sphere!).
 */
function CarapaceModel({ color, matProps, wireframe }: { color: string; matProps: (typeof MATERIALS)[number]; wireframe: boolean }) {
  const bodyGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, -0.48);
    shape.lineTo(1.12, -0.48);
    shape.lineTo(1.24, -0.05);
    shape.lineTo(0.88, 0.48);
    shape.lineTo(-0.88, 0.48);
    shape.lineTo(-1.24, -0.05);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    g.center();
    return g;
  }, []);

  const plateGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.88, -0.32);
    shape.lineTo(0.88, -0.32);
    shape.lineTo(1.02, 0.04);
    shape.lineTo(0.72, 0.34);
    shape.lineTo(-0.72, 0.34);
    shape.lineTo(-1.02, 0.04);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
    g.center();
    return g;
  }, []);

  const strapGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.16, 0.2, 0),
      new THREE.Vector3(-1.06, 0.98, -0.04),
      new THREE.Vector3(-0.35, 1.32, -0.08),
      new THREE.Vector3(0.35, 1.32, -0.08),
      new THREE.Vector3(1.06, 0.98, -0.04),
      new THREE.Vector3(1.16, 0.2, 0),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.062, 12, false);
  }, []);

  useEffect(() => () => { bodyGeom.dispose(); plateGeom.dispose(); strapGeom.dispose(); }, [bodyGeom, plateGeom, strapGeom]);

  return (
    <group position={[0, -0.1, 0]}>
      {/* Main Architectural Leather Chassis */}
      <mesh geometry={bodyGeom} castShadow receiveShadow>
        <meshPhysicalMaterial color="#141518" metalness={0.28} roughness={0.62} clearcoat={0.25} wireframe={wireframe} />
      </mesh>

      {/* Recessed Horizontal Zip Groove */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[1.68, 0.032, 0.66]} />
        <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={0.65} />
      </mesh>

      {/* Front Segmented Armor Carapace Plates */}
      <mesh geometry={plateGeom} position={[0, 0.0, 0.34]} castShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={matProps.metalness}
          roughness={matProps.roughness}
          clearcoat={matProps.clearcoat}
          iridescence={matProps.iridescence}
          iridescenceIOR={1.55}
          envMapIntensity={2.1}
          wireframe={wireframe}
        />
      </mesh>
      {/* Back Mirror Plate */}
      <mesh geometry={plateGeom} position={[0, 0.0, -0.34]} scale={[0.92, 0.92, 0.8]} castShadow>
        <meshPhysicalMaterial color="#2c2f36" metalness={0.92} roughness={0.18} clearcoat={1} wireframe={wireframe} />
      </mesh>

      {/* Precision Panel Ribs / Crease Flanges */}
      {[-0.48, 0, 0.48].map((x) => (
        <mesh key={x} position={[x, 0.0, 0.44]} rotation={[0, 0, x * 0.25]} castShadow>
          <boxGeometry args={[0.045, 0.64, 0.08]} />
          <meshPhysicalMaterial color="#16171a" metalness={0.9} roughness={0.2} wireframe={wireframe} />
        </mesh>
      ))}

      {/* Center Magnetic CNC Clasp */}
      <group position={[0, -0.1, 0.47]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.24, 0.12]} />
          <meshPhysicalMaterial color="#e6e9ef" metalness={1} roughness={0.08} envMapIntensity={2.2} wireframe={wireframe} />
        </mesh>
        <mesh position={[0, 0, 0.068]}>
          <boxGeometry args={[0.24, 0.04, 0.02]} />
          <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      </group>

      {/* Micro Rivet Pins */}
      {[[-0.78, 0.24], [0.78, 0.24], [-0.88, -0.22], [0.88, -0.22]].map(([rx, ry], i) => (
        <mesh key={i} position={[rx, ry, 0.445]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.04, 16]} />
          <meshPhysicalMaterial color="#e8ecf2" metalness={1} roughness={0.08} />
        </mesh>
      ))}

      {/* Structured Strap + Machined Roller Buckles */}
      <mesh geometry={strapGeom} castShadow>
        <meshPhysicalMaterial color="#1f2126" roughness={0.78} metalness={0.14} wireframe={wireframe} />
      </mesh>
      {[-1.12, 1.12].map((x) => (
        <group key={x} position={[x, 0.28, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.28, 0.26]} />
            <meshPhysicalMaterial color="#e4e8ee" metalness={1} roughness={0.09} envMapIntensity={2.2} />
          </mesh>
          <mesh position={[0, 0.08, 0.138]}>
            <boxGeometry args={[0.08, 0.03, 0.015]} />
            <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function VisorModel({ color, matProps, wireframe }: { color: string; matProps: (typeof MATERIALS)[number]; wireframe: boolean }) {
  const lensGeom = useMemo(
    () => new THREE.CylinderGeometry(1.18, 1.1, 0.56, 64, 4, true, -Math.PI * 0.42, Math.PI * 0.84),
    []
  );
  const browGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.14, 0.3, 0.26),
      new THREE.Vector3(-0.62, 0.38, 0.96),
      new THREE.Vector3(0, 0.34, 1.2),
      new THREE.Vector3(0.62, 0.38, 0.96),
      new THREE.Vector3(1.14, 0.3, 0.26),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.06, 16, false);
  }, []);
  const rimGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.08, -0.26, 0.24),
      new THREE.Vector3(-0.58, -0.32, 0.92),
      new THREE.Vector3(0, -0.24, 1.12),
      new THREE.Vector3(0.58, -0.32, 0.92),
      new THREE.Vector3(1.08, -0.26, 0.24),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.025, 12, false);
  }, []);

  useEffect(() => () => { lensGeom.dispose(); browGeom.dispose(); rimGeom.dispose(); }, [lensGeom, browGeom, rimGeom]);

  return (
    <group position={[0, 0.05, -0.2]}>
      <mesh geometry={lensGeom} castShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={matProps.metalness}
          roughness={Math.max(0.04, matProps.roughness * 0.45)}
          clearcoat={1}
          iridescence={Math.max(0.5, matProps.iridescence)}
          iridescenceIOR={1.65}
          envMapIntensity={2.3}
          side={THREE.DoubleSide}
          wireframe={wireframe}
        />
      </mesh>
      <mesh geometry={browGeom} castShadow>
        <meshPhysicalMaterial color="#18191e" metalness={0.92} roughness={0.14} clearcoat={1} wireframe={wireframe} />
      </mesh>
      <mesh geometry={rimGeom}>
        <meshPhysicalMaterial color="#e4e8ee" metalness={1} roughness={0.1} wireframe={wireframe} />
      </mesh>
      <mesh position={[0, 0.04, 1.19]}>
        <boxGeometry args={[0.12, 0.3, 0.06]} />
        <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={1.1} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.14, 0.26, 0.26]}>
          <mesh position={[side * 0.04, -0.05, -0.78]} rotation={[0.06, side * 0.07, 0]} castShadow>
            <boxGeometry args={[0.08, 0.12, 1.58]} />
            <meshPhysicalMaterial color="#e2e6ec" metalness={1} roughness={0.09} envMapIntensity={2.1} wireframe={wireframe} />
          </mesh>
          <mesh position={[side * 0.08, -0.22, -1.55]} rotation={[0.62, 0, 0]}>
            <boxGeometry args={[0.09, 0.12, 0.4]} />
            <meshStandardMaterial color="#18191d" roughness={0.55} />
          </mesh>
          <mesh position={[side * 0.08, 0.0, -0.1]}>
            <cylinderGeometry args={[0.06, 0.06, 0.14, 16]} />
            <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BootModel({ color, matProps, wireframe }: { color: string; matProps: (typeof MATERIALS)[number]; wireframe: boolean }) {
  const upperGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.84, -0.4);
    shape.lineTo(1.22, -0.4);
    shape.bezierCurveTo(1.42, -0.14, 1.16, 0.2, 0.54, 0.28);
    shape.bezierCurveTo(0.28, 0.36, 0.2, 0.65, 0.2, 1.28);
    shape.lineTo(-0.82, 1.28);
    shape.bezierCurveTo(-0.92, 0.6, -0.94, 0.1, -0.84, -0.4);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.66,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.1,
      bevelThickness: 0.1,
      curveSegments: 28,
    });
    geom.center();
    return geom;
  }, []);

  useEffect(() => () => upperGeom.dispose(), [upperGeom]);

  return (
    <group position={[-0.1, 0.0, 0]}>
      <mesh geometry={upperGeom} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={matProps.metalness}
          roughness={matProps.roughness}
          clearcoat={matProps.clearcoat}
          iridescence={matProps.iridescence}
          envMapIntensity={2.0}
          wireframe={wireframe}
        />
      </mesh>
      {/* Midsole Welt */}
      <mesh position={[0.14, -0.64, 0]}>
        <boxGeometry args={[2.32, 0.12, 0.94]} />
        <meshPhysicalMaterial color="#d8dce4" metalness={0.96} roughness={0.14} />
      </mesh>
      {/* Platform Sole */}
      <mesh position={[0.14, -0.82, 0]} castShadow>
        <boxGeometry args={[2.38, 0.28, 0.98]} />
        <meshStandardMaterial color="#121316" roughness={0.82} metalness={0.12} wireframe={wireframe} />
      </mesh>
      {[-0.84, -0.36, 0.12, 0.6, 1.06].map((x, idx) => (
        <mesh key={idx} position={[x, -1.01, 0]} castShadow>
          <boxGeometry args={[0.28, 0.13, 1.02]} />
          <meshStandardMaterial color={idx === 0 ? "#c8ff00" : "#181a1f"} roughness={0.7} />
        </mesh>
      ))}
      {/* Sculptural Metallic Heel Cage */}
      <mesh position={[-0.8, -0.28, 0]} castShadow>
        <boxGeometry args={[0.42, 0.64, 0.96]} />
        <meshPhysicalMaterial color="#e4e8ee" metalness={1} roughness={0.09} envMapIntensity={2.3} wireframe={wireframe} />
      </mesh>
      {/* Speed Lacing Bars */}
      {[0.46, 0.68, 0.9].map((y, idx) => (
        <mesh key={idx} position={[0.18, y, 0]}>
          <boxGeometry args={[0.16, 0.04, 0.88]} />
          <meshPhysicalMaterial color="#d4d8e0" metalness={1} roughness={0.12} />
        </mesh>
      ))}
      <mesh position={[-0.3, 0.96, 0]}>
        <boxGeometry args={[1.06, 0.08, 0.88]} />
        <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}

function MonarchWingModel({ color, matProps, wireframe }: { color: string; matProps: (typeof MATERIALS)[number]; wireframe: boolean }) {
  const wingGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.05);
    shape.bezierCurveTo(0.42, 0.62, 1.25, 1.28, 2.08, 1.35);
    shape.bezierCurveTo(2.38, 1.38, 2.45, 0.98, 2.15, 0.58);
    shape.bezierCurveTo(1.72, 0.05, 1.15, -0.18, 0.45, -0.2);
    shape.closePath();
    const h = new THREE.Path();
    h.moveTo(0.55, 0.25);
    h.bezierCurveTo(0.85, 0.62, 1.35, 0.86, 1.72, 0.82);
    h.bezierCurveTo(1.52, 0.48, 1.12, 0.26, 0.72, 0.18);
    h.closePath();
    shape.holes.push(h);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 4,
      bevelSize: 0.035,
      bevelThickness: 0.035,
    });
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const nx = Math.max(0, x / 2.2);
      pos.setZ(i, pos.getZ(i) + Math.sin(nx * Math.PI * 0.85) * 0.28);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  useEffect(() => () => wingGeom.dispose(), [wingGeom]);

  return (
    <group scale={0.78} position={[0, -0.05, 0]}>
      <mesh position={[0, 0.05, 0]} castShadow>
        <capsuleGeometry args={[0.12, 1.0, 16, 32]} />
        <meshPhysicalMaterial color="#1f2126" metalness={0.96} roughness={0.12} envMapIntensity={2.1} wireframe={wireframe} />
      </mesh>
      <mesh position={[0, 0.08, 0.13]}>
        <capsuleGeometry args={[0.025, 0.7, 8, 16]} />
        <meshStandardMaterial color="#c8ff00" emissive="#c8ff00" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} geometry={wingGeom} scale={[side, 1, 1]} rotation={[0, side * -0.34, 0]} castShadow>
          <meshPhysicalMaterial
            color={color}
            metalness={matProps.metalness}
            roughness={matProps.roughness}
            clearcoat={matProps.clearcoat}
            iridescence={matProps.iridescence}
            envMapIntensity={2.2}
            wireframe={wireframe}
          />
        </mesh>
      ))}
    </group>
  );
}

function ViewerScene({
  preset,
  colorwayHex,
  materialMode,
  autoRotate,
  wireframe,
  showHotspots,
  controlsRef,
}: {
  preset: ModelPreset;
  colorwayHex: string;
  materialMode: MaterialMode;
  autoRotate: boolean;
  wireframe: boolean;
  showHotspots: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const matProps = MATERIALS.find((m) => m.id === materialMode) || MATERIALS[0];
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.1) * 0.05;
  });

  const spots = HOTSPOTS[preset] || [];

  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight position={[5, 7, 6]} intensity={2.8} color="#ffffff" castShadow />
      <directionalLight position={[-6, 3, -3]} intensity={1.6} color="#dfe5ef" />
      <pointLight position={[3, 2, 3]} intensity={3.2} color="#c8ff00" distance={11} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4.8} position={[0, 6, 4]} scale={[12, 2.8, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3.6} position={[-6, 2, 3]} scale={[3, 9, 1]} color="#e2e8f2" rotation={[0, Math.PI / 2.2, 0]} />
        <Lightformer form="rect" intensity={3.2} position={[6, -1, 2]} scale={[2.5, 8, 1]} color="#c8ff00" rotation={[0, -Math.PI / 2.2, 0]} />
        <Lightformer form="ring" intensity={2.0} position={[0, -4, 0]} scale={[8, 8, 1]} color="#68707d" rotation={[-Math.PI / 2, 0, 0]} />
      </Environment>

      <group ref={groupRef}>
        {preset === "carapace-shell" && <CarapaceModel color={colorwayHex} matProps={matProps} wireframe={wireframe} />}
        {preset === "visor-sculpture" && <VisorModel color={colorwayHex} matProps={matProps} wireframe={wireframe} />}
        {preset === "monolith-boot" && <BootModel color={colorwayHex} matProps={matProps} wireframe={wireframe} />}
        {preset === "monarch-wing" && <MonarchWingModel color={colorwayHex} matProps={matProps} wireframe={wireframe} />}

        {showHotspots &&
          spots.map((spot) => (
            <Html key={spot.label} position={spot.pos} center distanceFactor={6}>
              <div className="flex items-center gap-2 whitespace-nowrap border border-acid/70 bg-obsidian/92 px-2.5 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-acid" />
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-bone">{spot.label}</p>
                  <p className="font-mono text-[8px] text-silver/80">{spot.spec}</p>
                </div>
              </div>
            </Html>
          ))}
      </group>

      <StudioPedestal />
      <ContactShadows position={[0, -1.3, 0]} opacity={0.62} scale={7} blur={2.4} far={3.5} color="#000000" />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate={autoRotate}
        autoRotateSpeed={1.2}
        minDistance={3.0}
        maxDistance={7.8}
      />
    </>
  );
}

interface ProductViewer3DProps {
  preset?: ModelPreset;
  title?: string;
  compact?: boolean;
}

export default function ProductViewer3D({
  preset = "carapace-shell",
  title = "CARAPACE-01",
  compact = false,
}: ProductViewer3DProps) {
  const [activeColor, setActiveColor] = useState<(typeof COLORWAYS)[number]>(COLORWAYS[0]);
  const [materialMode, setMaterialMode] = useState<MaterialMode>("chrome");
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [showHotspots, setShowHotspots] = useState(false);
  const [canRender, setCanRender] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setCanRender(Boolean(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setCanRender(false);
    }
  }, []);

  return (
    <div className={cn("relative flex w-full flex-col border border-hairline bg-void", compact ? "h-[460px]" : "h-[520px] sm:h-[580px] lg:h-[640px]")}>
      {/* Top HUD */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 lg:p-6">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-2 font-tech-meta text-[10px] text-acid">
            <span className="h-1.5 w-1.5 rounded-full bg-acid" />
            INTERACTIVE 3D STUDY
          </span>
          <p className="font-mono text-xs text-bone/90">{title}</p>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            title="Toggle technical callouts"
            className={cn(
              "flex h-9 w-9 items-center justify-center border border-hairline transition-colors",
              showHotspots ? "border-acid bg-acid text-obsidian" : "bg-obsidian/80 text-bone hover:border-bone"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setWireframe((v) => !v)}
            title="Toggle wireframe study"
            className={cn(
              "flex h-9 w-9 items-center justify-center border border-hairline transition-colors",
              wireframe ? "border-acid bg-acid text-obsidian" : "bg-obsidian/80 text-bone hover:border-bone"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? "Pause rotation" : "Resume rotation"}
            className="flex h-9 w-9 items-center justify-center border border-hairline bg-obsidian/80 text-bone transition-colors hover:border-bone"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => controlsRef.current?.reset()}
            title="Reset camera"
            className="flex h-9 w-9 items-center justify-center border border-hairline bg-obsidian/80 text-bone transition-colors hover:border-acid hover:text-acid"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas Stage */}
      <div className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_center,_rgba(54,58,66,0.42)_0%,_rgba(10,10,12,1)_72%)]">
        {canRender ? (
          <Canvas
            shadows
            dpr={[1, 1.75]}
            camera={{ position: [2.8, 1.25, 4.4], fov: 35 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.28,
            }}
          >
            <ViewerScene
              preset={preset}
              colorwayHex={activeColor.hex}
              materialMode={materialMode}
              autoRotate={autoRotate}
              wireframe={wireframe}
              showHotspots={showHotspots}
              controlsRef={controlsRef}
            />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center">
            <p className="font-tech-meta text-mist">WebGL 3D inspection unavailable on this device.</p>
          </div>
        )}

        <p className="pointer-events-none absolute bottom-3 left-4 font-tech-meta text-[9px] text-mist/85">
          DRAG TO ORBIT · SCROLL TO ZOOM · 360° TURNTABLE
        </p>
      </div>

      {/* Control Strip */}
      <div className="grid grid-cols-1 gap-4 border-t border-hairline bg-obsidian p-4 sm:grid-cols-2 lg:p-5">
        <div>
          <p className="mb-2 font-tech-meta text-[10px] text-mist">
            FINISH COLOR — <span className="text-bone">{activeColor.name}</span>
          </p>
          <div className="flex items-center gap-2">
            {COLORWAYS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveColor(c)}
                aria-label={`Select ${c.name}`}
                className={cn(
                  "flex h-8 w-8 items-center justify-center border transition-all",
                  activeColor.id === c.id ? "border-acid scale-105" : "border-hairline hover:border-bone/60"
                )}
              >
                <span className="h-5 w-5" style={{ backgroundColor: c.hex }} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 font-tech-meta text-[10px] text-mist">SURFACE MATERIAL</p>
          <div className="flex flex-wrap gap-1.5">
            {MATERIALS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMaterialMode(m.id)}
                className={cn(
                  "border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
                  materialMode === m.id
                    ? "border-acid bg-acid text-obsidian"
                    : "border-hairline text-bone/80 hover:border-bone hover:text-bone"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
