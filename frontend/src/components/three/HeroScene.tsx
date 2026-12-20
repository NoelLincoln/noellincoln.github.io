"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import type { Group, Mesh } from "three";
import { heroFacts, type HeroItem } from "@/data/heroFacts";
import { blockX, jumpY, nextAutoTarget, stepToward } from "./heroGame";

// aria-hidden: Hero renders the same facts as an sr-only list for assistive tech.

const N = heroFacts.length;
const BLOCK_Y = 2.15;
const SPACING = 0.9;
const BLOCK_SIZE = 0.62;
const JUMP_HEIGHT = 0.6; // head top (≈1.25) + this just reaches the block's underside (≈1.84)
const JUMP_TIME = 0.7;
const RUN_SPEED = 2.6;
const PATROL_SPEED = 0.7;
const PATROL_EDGE = 2.0;

const bx = (i: number) => blockX(i, N) * SPACING;

/** Pull the camera back on narrow (portrait) canvases so every block fits. */
const cameraZ = (width: number, height: number) => (width / height < 1.1 ? 7.6 : 5.9);
const AUTOPLAY_AFTER_S = 5;
const BUMP_TIME = 0.3;

function detectWebGL(): boolean {
  if (typeof window === "undefined" || !window.WebGLRenderingContext) return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ||
      canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Backstop: if the canvas throws at runtime, drop it instead of crashing the page. */
class CanvasErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Game = {
  x: number;
  dir: 1 | -1;
  target: number | null;
  jumpT: number | null;
  hit: boolean;
  idle: number;
  bump: number[];
};

function World({
  animate,
  isDark,
  opened,
  onHit,
}: {
  animate: boolean;
  isDark: boolean;
  opened: boolean[];
  onHit: (i: number) => void;
}) {
  const game = useRef<Game>({
    x: -PATROL_EDGE,
    dir: 1,
    target: null,
    jumpT: null,
    hit: false,
    idle: 0,
    bump: Array(N).fill(0),
  });
  // Latest `opened` for the frame loop's autoplay, without re-creating the loop.
  const openedRef = useRef(opened);
  useEffect(() => {
    openedRef.current = opened;
  }, [opened]);
  const [hovered, setHovered] = useState<number | null>(null);

  const body = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const blocks = useRef<(Mesh | null)[]>([]);
  const gems = useRef<Group>(null);
  const items = useRef<(Group | null)[]>([]);

  useFrame((state, rawDt) => {
    if (!animate || !body.current) return;
    const dt = Math.min(rawDt, 0.05);
    const g = game.current;
    const t = state.clock.elapsedTime;
    let y = 0;
    let moving = false;

    if (g.jumpT !== null) {
      g.jumpT += dt / JUMP_TIME;
      y = jumpY(g.jumpT, JUMP_HEIGHT);
      if (!g.hit && g.jumpT >= 0.5 && g.target !== null) {
        g.hit = true;
        g.bump[g.target] = BUMP_TIME;
        onHit(g.target);
      }
      if (g.jumpT >= 1) {
        g.jumpT = null;
        g.target = null;
        g.idle = 0;
      }
    } else if (g.target !== null) {
      const tx = bx(g.target);
      if (tx !== g.x) g.dir = tx > g.x ? 1 : -1;
      g.x = stepToward(g.x, tx, RUN_SPEED, dt);
      moving = true;
      if (g.x === tx) {
        g.jumpT = 0;
        g.hit = false;
      }
    } else {
      g.x += g.dir * PATROL_SPEED * dt;
      if (Math.abs(g.x) > PATROL_EDGE) g.dir = g.x > 0 ? -1 : 1;
      moving = true;
      g.idle += dt;
      if (g.idle > AUTOPLAY_AFTER_S) {
        g.target = nextAutoTarget(openedRef.current);
        g.idle = 0;
      }
    }

    body.current.position.set(g.x, y, 0);
    const face = g.jumpT !== null ? 0 : g.dir * 1.1;
    body.current.rotation.y += (face - body.current.rotation.y) * Math.min(1, dt * 10);
    const swing = moving ? Math.sin(t * 14) * 0.7 : 0;
    if (legL.current && legR.current) {
      legL.current.rotation.x = g.jumpT !== null ? -0.5 : swing;
      legR.current.rotation.x = g.jumpT !== null ? 0.3 : -swing;
    }
    if (armL.current && armR.current) {
      armL.current.rotation.x = g.jumpT !== null ? 0.4 : -swing;
      armR.current.rotation.x = g.jumpT !== null ? -Math.PI : swing;
    }

    blocks.current.forEach((m, i) => {
      if (!m) return;
      let off = Math.sin(t * 1.5 + i) * 0.04;
      if (g.bump[i] > 0) {
        g.bump[i] = Math.max(0, g.bump[i] - dt);
        off += Math.sin((1 - g.bump[i] / BUMP_TIME) * Math.PI) * 0.2;
      }
      m.position.y = BLOCK_Y + off;
      m.rotation.y = Math.sin(t * 0.6 + i) * 0.15;
    });

    if (gems.current) gems.current.rotation.y = t * 0.2;

    items.current.forEach((it) => {
      if (!it) return;
      it.scale.setScalar(it.scale.x + (1 - it.scale.x) * Math.min(1, dt * 8));
      it.rotation.y += dt * 0.8;
    });

    state.camera.position.x += (state.pointer.x * 0.6 - state.camera.position.x) * 0.04;
    state.camera.position.y += (1.7 + state.pointer.y * 0.3 - state.camera.position.y) * 0.04;
    state.camera.position.z = cameraZ(state.size.width, state.size.height);
    state.camera.lookAt(0, 1.15, 0);
  });

  function handleClick(i: number) {
    const g = game.current;
    if (!animate) {
      onHit(i);
      return;
    }
    if (g.jumpT !== null) return; // finish the current jump first
    g.target = i;
    g.idle = 0;
  }

  const stage = isDark ? "#4048a8" : "#7b86ff";
  const stageSide = isDark ? "#2b3180" : "#5a66e8";

  return (
    <>
      <hemisphereLight
        args={[isDark ? "#a5b4fc" : "#ffffff", isDark ? "#141720" : "#ddd0d0", 0.9]}
      />
      <directionalLight position={[3, 6, 4]} intensity={isDark ? 1.3 : 1.6} />

      <mesh position={[0, -0.2, 0]} scale={[1, 1, 0.45]}>
        <cylinderGeometry args={[2.75, 3.0, 0.4, 8]} />
        <meshStandardMaterial color={stage} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.6, 0]} scale={[1, 1, 0.45]}>
        <cylinderGeometry args={[3.0, 2.1, 0.4, 8]} />
        <meshStandardMaterial color={stageSide} flatShading roughness={0.9} />
      </mesh>

      <group ref={gems}>
        {[
          [-2.7, 3.0, -2.5, "#f59e0b"],
          [2.7, 3.2, -2.2, "#06b6d4"],
        ].map(([x, y, z, c], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]}>
            <icosahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color={c as string}
              flatShading
              emissive={c as string}
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}
      </group>

      {heroFacts.map((f, i) => (
        <mesh
          key={f.title}
          ref={(m) => {
            blocks.current[i] = m;
          }}
          position={[bx(i), BLOCK_Y, 0]}
          scale={hovered === i ? 1.1 : 1}
          onClick={(e) => {
            e.stopPropagation();
            handleClick(i);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(i);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(null);
            document.body.style.cursor = "";
          }}
        >
          <boxGeometry args={[BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE]} />
          <meshStandardMaterial
            color={f.color}
            flatShading
            roughness={0.45}
            emissive={f.color}
            emissiveIntensity={opened[i] ? 0.12 : 0.45}
          />
          {opened[i] && (
            <group
              ref={(g) => {
                items.current[i] = g;
              }}
              position={[0, BLOCK_SIZE / 2 + 0.24, 0]}
              scale={animate ? 0.01 : 1}
            >
              <Item kind={f.item} color={f.color} />
            </group>
          )}
        </mesh>
      ))}

      <group ref={body} position={[-PATROL_EDGE, 0, 0]}>
        <group ref={legL} position={[-0.1, 0.45, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <boxGeometry args={[0.12, 0.42, 0.12]} />
            <meshStandardMaterial color="#172b4d" flatShading />
          </mesh>
        </group>
        <group ref={legR} position={[0.1, 0.45, 0]}>
          <mesh position={[0, -0.21, 0]}>
            <boxGeometry args={[0.12, 0.42, 0.12]} />
            <meshStandardMaterial color="#172b4d" flatShading />
          </mesh>
        </group>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.2, 0.27, 0.5, 6]} />
          <meshStandardMaterial color="#4f46e5" flatShading />
        </mesh>
        <group ref={armL} position={[-0.3, 0.88, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <boxGeometry args={[0.1, 0.36, 0.1]} />
            <meshStandardMaterial color="#4f46e5" flatShading />
          </mesh>
        </group>
        <group ref={armR} position={[0.3, 0.88, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <boxGeometry args={[0.1, 0.36, 0.1]} />
            <meshStandardMaterial color="#4f46e5" flatShading />
          </mesh>
        </group>
        <mesh position={[0, 1.08, 0]}>
          <icosahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial color="#8d5a3b" flatShading />
        </mesh>
        <mesh position={[0, 1.17, -0.02]} scale={[1.05, 0.55, 1.05]}>
          <dodecahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial color="#1f2937" flatShading />
        </mesh>
      </group>
    </>
  );
}

const mat = (color: string, glow = 0) => (
  <meshStandardMaterial color={color} flatShading emissive={color} emissiveIntensity={glow} />
);

function Item({ kind, color }: { kind: HeroItem; color: string }) {
  switch (kind) {
    case "monitor":
      return (
        <group>
          <mesh>
            <boxGeometry args={[0.36, 0.24, 0.04]} />
            {mat("#172b4d")}
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.31, 0.19, 0.005]} />
            {mat("#a5b4fc", 0.8)}
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.08, 6]} />
            {mat("#334155")}
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[0.16, 0.02, 0.09]} />
            {mat("#334155")}
          </mesh>
        </group>
      );
    case "server":
      return (
        <group>
          {[-0.09, 0, 0.09].map((y, i) => (
            <group key={y} position={[0, y, 0]}>
              <mesh>
                <boxGeometry args={[0.32, 0.075, 0.22]} />
                {mat("#334155")}
              </mesh>
              <mesh position={[0.11, 0, 0.111]}>
                <boxGeometry args={[0.03, 0.025, 0.005]} />
                {mat(i === 1 ? "#f59e0b" : "#22c55e", 1.2)}
              </mesh>
            </group>
          ))}
        </group>
      );
    case "cloud":
      return (
        <group>
          {(
            [
              [-0.11, -0.02, 0.11],
              [0.02, 0.04, 0.14],
              [0.14, -0.02, 0.1],
            ] as const
          ).map(([x, y, r]) => (
            <mesh key={x} position={[x, y, 0]}>
              <icosahedronGeometry args={[r, 0]} />
              {mat("#f8fafc", 0.15)}
            </mesh>
          ))}
        </group>
      );
    case "rocket":
      return (
        <group rotation={[0, 0, -0.35]}>
          <mesh>
            <cylinderGeometry args={[0.06, 0.07, 0.26, 6]} />
            {mat("#f8fafc")}
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <coneGeometry args={[0.06, 0.12, 6]} />
            {mat("#ef4444")}
          </mesh>
          <mesh position={[0, -0.13, 0]}>
            <coneGeometry args={[0.11, 0.08, 3]} />
            {mat("#ef4444")}
          </mesh>
          <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.045, 0.1, 5]} />
            {mat("#f59e0b", 1.4)}
          </mesh>
        </group>
      );
    case "flag":
      return (
        <group>
          <mesh>
            <cylinderGeometry args={[0.012, 0.012, 0.44, 5]} />
            {mat("#e2e8f0")}
          </mesh>
          <mesh position={[0.1, 0.13, 0]}>
            <boxGeometry args={[0.2, 0.12, 0.012]} />
            {mat("#facc15", 0.3)}
          </mesh>
          <mesh position={[0, -0.21, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.03, 6]} />
            {mat(color)}
          </mesh>
        </group>
      );
  }
}

/** Half the visible width of the z = 0 plane, in scene units (≈ the same at both camera distances). */
const VIEW_HALF_WIDTH = 2.95;

function FactCard({ index, opened }: { index: number; opened: boolean[] }) {
  const fact = heroFacts[index];
  const unlocked = opened.filter(Boolean).length;
  const allOpen = unlocked === N;
  const pointerLeft = `${Math.max(8, Math.min(92, 50 + (bx(index) / VIEW_HALF_WIDTH) * 50))}%`;

  return (
    <>
      <div
        key={index}
        className="relative w-72 max-w-full px-5 py-3 text-left drop-shadow-[0_10px_14px_rgba(15,23,42,0.35)] motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300"
        style={{
          color: fact.ink,
          background: `linear-gradient(135deg, transparent 58%, rgba(0,0,0,0.16) 58%), ${fact.color}`,
          clipPath:
            "polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)",
        }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-80">
          {`${unlocked}/${N} unlocked`}
        </p>
        <p className="mt-0.5 text-lg font-extrabold uppercase leading-tight">{`+ ${fact.title}`}</p>
        <p className="mt-1 text-sm font-medium leading-snug">{fact.text}</p>
        {allOpen && (
          <a
            href="#contact"
            tabIndex={-1}
            className="mt-2 block border-t border-current/30 pt-2 text-sm font-bold hover:underline"
          >
            {"Let's build something together →"}
          </a>
        )}
      </div>
      <div
        className="absolute bottom-0 h-0 w-0 -translate-x-1/2 border-x-[10px] border-t-[12px] border-x-transparent transition-[left] duration-300"
        style={{ left: pointerLeft, borderTopColor: fact.color }}
      />
    </>
  );
}

/** Shown when WebGL is unavailable: the same facts as a plain grid. */
function FactGrid() {
  return (
    <ul className="grid h-full content-center gap-3 sm:grid-cols-2">
      {heroFacts.map((f) => (
        <li key={f.title} className="rounded-xl bg-white/70 dark:bg-slate-900/70 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: f.color }}>
            {f.title}
          </p>
          <p className="text-sm text-[#172b4d] dark:text-slate-100">{f.text}</p>
        </li>
      ))}
    </ul>
  );
}

export default function HeroScene() {
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [opened, setOpened] = useState<boolean[]>(() => Array(N).fill(false));
  const [active, setActive] = useState<number | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    setWebglOk(detectWebGL());
  }, []);

  // Stop the render loop once the hero scrolls out of view (saves GPU/battery).
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [webglOk]);

  if (webglOk === null) return null;
  if (!webglOk) return <FactGrid />;

  const animate = !prefersReducedMotion;

  function onHit(i: number) {
    setOpened((prev) => prev.map((v, j) => v || j === i));
    setActive(i);
  }

  return (
    <div ref={wrapperRef} aria-hidden className="flex h-full w-full flex-col">
      {/* Card area above the 3D view: cards live in normal flow, so they're never clipped and never cover the blocks. */}
      <div className="relative flex min-h-[156px] shrink-0 items-end justify-center pb-3">
        {active === null ? (
          <p className="pb-2 text-xs text-[#344563] dark:text-[#94a3b8]">
            Click or tap a block to learn more about me
          </p>
        ) : (
          <FactCard index={active} opened={opened} />
        )}
      </div>
      <div className="relative min-h-0 flex-1">
        <CanvasErrorBoundary>
          <Canvas
            camera={{ position: [0, 1.7, 5.9], fov: 42 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, alpha: true }}
            frameloop={animate && inView ? "always" : "demand"}
            onCreated={({ camera, size }) => {
              camera.position.z = cameraZ(size.width, size.height);
              camera.lookAt(0, 1.15, 0);
            }}
          >
            <World
              animate={animate}
              isDark={resolvedTheme === "dark"}
              opened={opened}
              onHit={onHit}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>
    </div>
  );
}
