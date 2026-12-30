"use client";

import * as React from "react";
import * as THREE from "three";
import pakistanGeo from "@/data/pakistan-geo.json";
import { REWDP_CITY_BASELINES, type CityId } from "@/data/rewdp-reference";
import { cn } from "@/lib/utils";

/** Real geographic coordinates [lon, lat] for the 6 REWD-P cities. */
const CITY_LON_LAT: Record<
  CityId,
  { lon: number; lat: number; align: "left" | "right" }
> = {
  skardu: { lon: 75.6333, lat: 35.2971, align: "right" },
  peshawar: { lon: 71.5249, lat: 34.0151, align: "left" },
  islamabad: { lon: 73.0479, lat: 33.6844, align: "right" },
  lahore: { lon: 74.3587, lat: 31.5204, align: "right" },
  multan: { lon: 71.5249, lat: 30.1575, align: "right" },
  karachi: { lon: 67.0011, lat: 24.8607, align: "right" },
};

const NETWORK_LINKS: Array<[CityId, CityId]> = [
  ["skardu", "islamabad"],
  ["peshawar", "islamabad"],
  ["islamabad", "lahore"],
  ["islamabad", "multan"],
  ["lahore", "multan"],
  ["multan", "karachi"],
];

// Equirectangular projection centered on Pakistan (cosine-corrected for ~30°N)
const CENTER_LON = 69.2;
const CENTER_LAT = 30.3;
const COS_LAT = Math.cos((CENTER_LAT * Math.PI) / 180);
const SCALE = 0.24;

function projectToWorld(lon: number, lat: number): [number, number] {
  const x = (lon - CENTER_LON) * COS_LAT * SCALE;
  const y = (lat - CENTER_LAT) * SCALE;
  return [x, y];
}

/**
 * Interactive Three.js 3D extruded map of Pakistan built from the real
 * geoBoundaries national polygon (`pakistan-geo.json`), with 3D/2D camera
 * transitions, pointer tilt, glowing network arcs, and projected clickable city pills.
 */
export function Pakistan3DCanvas({
  viewMode,
  selectedCity,
  onSelectCity,
}: {
  viewMode: "3d" | "2d";
  selectedCity: "all" | CityId;
  onSelectCity: (cityId: CityId, name: string) => void;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const viewModeRef = React.useRef(viewMode);
  const selectedCityRef = React.useRef(selectedCity);
  const dragRef = React.useRef<{
    active: boolean;
    startX: number;
    startY: number;
    yaw: number;
    pitch: number;
    targetYaw: number;
    targetPitch: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
  });

  const [webglReady, setWebglReady] = React.useState(true);
  const pinRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  React.useEffect(() => {
    viewModeRef.current = viewMode;
    if (viewMode === "2d") {
      dragRef.current.targetYaw = 0;
      dragRef.current.targetPitch = 0;
    }
  }, [viewMode]);

  React.useEffect(() => {
    selectedCityRef.current = selectedCity;
  }, [selectedCity]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const id = requestAnimationFrame(() => setWebglReady(false));
      return () => cancelAnimationFrame(id);
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 340);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.35, -2.55, 5.15);
    camera.lookAt(0, 0.05, 0);

    // Lighting for glossy 3D relief
    scene.add(new THREE.AmbientLight(0x93c5fd, 1.45));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-2.5, 3.5, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
    rimLight.position.set(3.5, -2.5, 2.5);
    scene.add(rimLight);

    const mapGroup = new THREE.Group();
    scene.add(mapGroup);

    // Build Pakistan Shape from real GeoJSON ring
    const ring = pakistanGeo.ring as Array<[number, number]>;
    const shape = new THREE.Shape();
    const rimPoints: THREE.Vector3[] = [];
    ring.forEach(([lon, lat], i) => {
      const [wx, wy] = projectToWorld(lon, lat);
      if (i === 0) shape.moveTo(wx, wy);
      else shape.lineTo(wx, wy);
      rimPoints.push(new THREE.Vector3(wx, wy, 0.27));
    });

    const extrudeDepth = 0.24;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 1,
    });

    const topMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      emissive: 0x0a2463,
      emissiveIntensity: 0.45,
      roughness: 0.26,
      metalness: 0.18,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x0b1e49,
      emissive: 0x06122e,
      emissiveIntensity: 0.4,
      roughness: 0.45,
      metalness: 0.25,
    });

    const pakistanMesh = new THREE.Mesh(geom, [topMat, sideMat]);
    mapGroup.add(pakistanMesh);

    // Glowing cyan top border
    const rimGeom = new THREE.BufferGeometry().setFromPoints(rimPoints);
    const rimLine = new THREE.LineLoop(
      rimGeom,
      new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.9,
      })
    );
    mapGroup.add(rimLine);

    // Subtle elevation glow plane underneath
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.15, 48),
      new THREE.MeshBasicMaterial({
        color: 0x1e40af,
        transparent: true,
        opacity: 0.12,
      })
    );
    shadowDisc.position.set(0.05, -0.05, -0.06);
    mapGroup.add(shadowDisc);

    // 3D curved network arcs between cities
    NETWORK_LINKS.forEach(([fromId, toId]) => {
      const a = CITY_LON_LAT[fromId];
      const b = CITY_LON_LAT[toId];
      const [ax, ay] = projectToWorld(a.lon, a.lat);
      const [bx, by] = projectToWorld(b.lon, b.lat);
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2;
      const dist = Math.hypot(bx - ax, by - ay);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ax, ay, 0.28),
        new THREE.Vector3(midX, midY, 0.34 + dist * 0.18),
        new THREE.Vector3(bx, by, 0.28)
      );
      const arcGeom = new THREE.BufferGeometry().setFromPoints(
        curve.getPoints(28)
      );
      const arcLine = new THREE.Line(
        arcGeom,
        new THREE.LineBasicMaterial({
          color: 0x93c5fd,
          transparent: true,
          opacity: 0.72,
        })
      );
      mapGroup.add(arcLine);
    });

    // 3D city beacon spheres & anchor vectors
    const cityAnchors: Array<{
      id: CityId;
      name: string;
      color: string;
      align: "left" | "right";
      localVec: THREE.Vector3;
      beacon: THREE.Mesh;
      halo: THREE.Mesh;
    }> = REWDP_CITY_BASELINES.map((city) => {
      const geo = CITY_LON_LAT[city.id];
      const [wx, wy] = projectToWorld(geo.lon, geo.lat);
      const colorNum = parseInt(city.chartColorHex.replace("#", ""), 16);

      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 16, 16),
        new THREE.MeshBasicMaterial({ color: colorNum })
      );
      beacon.position.set(wx, wy, 0.295);
      mapGroup.add(beacon);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.07, 0.11, 24),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide,
        })
      );
      halo.position.set(wx, wy, 0.285);
      mapGroup.add(halo);

      return {
        id: city.id,
        name: city.name,
        color: city.chartColorHex,
        align: geo.align,
        localVec: new THREE.Vector3(wx, wy, 0.3),
        beacon,
        halo,
      };
    });

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let rafId = 0;
    const timer = new THREE.Timer();
    timer.connect(document);
    const tmpVec = new THREE.Vector3();

    const animate = (timestamp?: number) => {
      rafId = requestAnimationFrame(animate);
      timer.update(timestamp);
      const t = timer.getElapsed();
      const is3D = viewModeRef.current === "3d";

      // Smoothly interpolate camera between 3D tilted perspective & 2D flat overhead
      const targetPos = is3D
        ? new THREE.Vector3(0.32, -2.55, 5.05)
        : new THREE.Vector3(0.0, 0.0, 5.45);
      camera.position.lerp(targetPos, 0.12);
      camera.lookAt(0, is3D ? 0.04 : 0.02, 0);

      // Gentle idle float in 3D mode + interactive drag tilt
      const drag = dragRef.current;
      drag.yaw += (drag.targetYaw - drag.yaw) * 0.1;
      drag.pitch += (drag.targetPitch - drag.pitch) * 0.1;
      mapGroup.rotation.y = is3D
        ? drag.yaw + Math.sin(t * 0.55) * 0.045
        : 0;
      mapGroup.rotation.x = is3D
        ? drag.pitch + Math.cos(t * 0.45) * 0.02
        : 0;

      // Pulse active city halo
      const activeId = selectedCityRef.current;
      cityAnchors.forEach((pin) => {
        const isActive = activeId === pin.id;
        const pulse = isActive ? 1 + Math.sin(t * 4) * 0.25 : 1;
        pin.halo.scale.set(pulse, pulse, 1);
      });

      renderer.render(scene, camera);

      // Project 3D city anchors directly onto button DOM styles (zero React re-renders at 60fps)
      mapGroup.updateMatrixWorld();
      cityAnchors.forEach((pin) => {
        const el = pinRefs.current[pin.id];
        if (!el) return;
        tmpVec.copy(pin.localVec).applyMatrix4(mapGroup.matrixWorld);
        tmpVec.project(camera);
        el.style.left = `${((tmpVec.x + 1) / 2) * 100}%`;
        el.style.top = `${((-tmpVec.y + 1) / 2) * 100}%`;
        el.style.opacity = "";
      });
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      timer.dispose();
      ro.disconnect();
      geom.dispose();
      topMat.dispose();
      sideMat.dispose();
      rimGeom.dispose();
      renderer.dispose();
    };
  }, []);

  if (!webglReady) {
    return (
      <PakistanGeoFallbackSvg
        selectedCity={selectedCity}
        onSelectCity={onSelectCity}
      />
    );
  }

  return (
    <div
      className="relative h-[380px] w-full select-none overflow-hidden rounded-2xl"
      onPointerDown={(e) => {
        if (viewMode !== "3d") return;
        dragRef.current.active = true;
        dragRef.current.startX = e.clientX;
        dragRef.current.startY = e.clientY;
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d.active || viewMode !== "3d") return;
        const dx = (e.clientX - d.startX) / 160;
        const dy = (e.clientY - d.startY) / 160;
        d.targetYaw = Math.max(-0.45, Math.min(0.45, dx));
        d.targetPitch = Math.max(-0.35, Math.min(0.35, dy));
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
        dragRef.current.targetYaw = 0;
        dragRef.current.targetPitch = 0;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
        dragRef.current.targetYaw = 0;
        dragRef.current.targetPitch = 0;
      }}
    >
      <div
        ref={containerRef}
        className={cn("h-full w-full", viewMode === "3d" && "cursor-grab active:cursor-grabbing")}
        aria-label="Interactive 3D map of Pakistan showing the six REWD-P cities"
        role="img"
      />

      {/* Projected interactive HTML pill markers locked to 3D coordinates */}
      {REWDP_CITY_BASELINES.map((city) => {
        const geo = CITY_LON_LAT[city.id];
        const active = selectedCity === city.id;
        const dimmed = selectedCity !== "all" && !active;
        return (
          <button
            key={city.id}
            ref={(el) => {
              pinRefs.current[city.id] = el;
            }}
            type="button"
            onClick={() => onSelectCity(city.id, city.name)}
            aria-label={`Focus ${city.name}`}
            aria-pressed={active}
            style={{
              left: "50%",
              top: "50%",
              transform:
                geo.align === "left"
                  ? "translate(calc(-100% + 12px), -50%)"
                  : "translate(-12px, -50%)",
            }}
            className={cn(
              "absolute z-10 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(9,27,66,0.4)] backdrop-blur-md transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
              geo.align === "left" && "flex-row-reverse",
              active
                ? "border-white bg-[#091b42] scale-105"
                : "border-sky-200/45 bg-[#0b1d47]/85 hover:bg-[#091b42] hover:scale-105",
              dimmed && "opacity-45"
            )}
          >
            <span
              aria-hidden="true"
              className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full border border-white"
              style={{ backgroundColor: city.chartColorHex }}
            >
              <span className="h-1 w-1 rounded-full bg-white" />
            </span>
            <span className="whitespace-nowrap">{city.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Clean GeoJSON SVG fallback if WebGL is unavailable on a device. */
function PakistanGeoFallbackSvg({
  selectedCity,
  onSelectCity,
}: {
  selectedCity: "all" | CityId;
  onSelectCity: (cityId: CityId, name: string) => void;
}) {
  const ring = pakistanGeo.ring as Array<[number, number]>;
  const pathD = ring
    .map(([lon, lat], i) => {
      const [wx, wy] = projectToWorld(lon, lat);
      const sx = 180 + wx * 85;
      const sy = 190 - wy * 85;
      return `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(" ") + " Z";

  return (
    <svg
      viewBox="0 0 380 380"
      className="h-[360px] w-full"
      role="img"
      aria-label="Map of Pakistan showing six REWD-P cities"
    >
      <path d={pathD} fill="#1d4ed8" stroke="#7dd3fc" strokeWidth="2" />
      {REWDP_CITY_BASELINES.map((city) => {
        const geo = CITY_LON_LAT[city.id];
        const [wx, wy] = projectToWorld(geo.lon, geo.lat);
        const cx = 180 + wx * 85;
        const cy = 190 - wy * 85;
        const active = selectedCity === city.id;
        return (
          <g
            key={city.id}
            onClick={() => onSelectCity(city.id, city.name)}
            className="cursor-pointer"
          >
            <circle
              cx={cx}
              cy={cy}
              r={active ? 6.5 : 5}
              fill={city.chartColorHex}
              stroke="#ffffff"
              strokeWidth={1.6}
            />
            <text x={cx + 8} y={cy + 4} fontSize="11" fill="#ffffff">
              {city.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
