import * as React from "react";
import type { CityId } from "@/data/rewdp-reference";

/**
 * Lightweight inline-SVG illustrations for the Overview page.
 *
 * Everything here is purely decorative (aria-hidden): stylized landmark scenes
 * per city, the hero skyline, and a seeded decorative sparkline. No external
 * images are loaded. Gradient IDs are namespaced per city because each scene
 * renders at most once per page.
 */

interface SceneProps {
  className?: string;
}

function Sky({ id, top, bottom }: { id: string; top: string; bottom: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="200" height="80" fill={`url(#${id})`} />
    </>
  );
}

function SceneSvg({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 200 80"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Islamabad — Faisal Mosque tent silhouette in front of the Margalla Hills. */
function IslamabadScene({ className }: SceneProps) {
  return (
    <SceneSvg className={className}>
      <Sky id="lm-isb-sky" top="#b9d7f3" bottom="#eef6fd" />
      <circle cx="160" cy="20" r="14" fill="#ffffff" opacity="0.55" />
      <path
        d="M0,50 C18,38 34,41 50,34 C68,27 82,37 98,31 C118,23 136,34 152,28 C172,22 186,32 200,29 L200,80 L0,80Z"
        fill="#8eaecb"
        opacity="0.75"
      />
      <path
        d="M0,60 C28,52 58,58 88,54 C122,49 160,58 200,53 L200,80 L0,80Z"
        fill="#8fbf8c"
      />
      {/* Rear minarets */}
      <rect x="85" y="34" width="1.8" height="32" fill="#cbd5e1" />
      <path d="M85,34 L85.9,28 L86.8,34Z" fill="#cbd5e1" />
      <rect x="113.2" y="34" width="1.8" height="32" fill="#cbd5e1" />
      <path d="M113.2,34 L114.1,28 L115,34Z" fill="#cbd5e1" />
      {/* Tent prayer hall */}
      <path d="M78,66 L100,42 L122,66Z" fill="#f8fafc" />
      <path d="M100,42 L122,66 L106,66Z" fill="#d6dde6" />
      <path d="M96,66 L100,58 L104,66Z" fill="#94a3b8" opacity="0.6" />
      <rect x="74" y="65" width="52" height="4" rx="1" fill="#e5e9ef" />
      {/* Front minarets */}
      <rect x="68.5" y="22" width="2.6" height="46" fill="#eef2f7" />
      <rect x="69.8" y="22" width="1.3" height="46" fill="#cfd8e3" />
      <path d="M68.5,22 L69.8,13 L71.1,22Z" fill="#eef2f7" />
      <rect x="67.9" y="34" width="3.8" height="1.6" fill="#cfd8e3" />
      <rect x="128.9" y="22" width="2.6" height="46" fill="#eef2f7" />
      <rect x="130.2" y="22" width="1.3" height="46" fill="#cfd8e3" />
      <path d="M128.9,22 L130.2,13 L131.5,22Z" fill="#eef2f7" />
      <rect x="128.3" y="34" width="3.8" height="1.6" fill="#cfd8e3" />
      <rect x="0" y="68" width="200" height="12" fill="#78a874" />
      <ellipse cx="40" cy="68" rx="10" ry="5" fill="#4f8a5a" />
      <ellipse cx="160" cy="68" rx="12" ry="5.5" fill="#4f8a5a" />
    </SceneSvg>
  );
}

/** Karachi — white domed Mazar-e-Quaid mausoleum on a stepped plinth. */
function KarachiScene({ className }: SceneProps) {
  return (
    <SceneSvg className={className}>
      <Sky id="lm-khi-sky" top="#c4ddf6" bottom="#f2f8fd" />
      <defs>
        <linearGradient id="lm-khi-dome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d5dce6" />
        </linearGradient>
      </defs>
      {/* Distant skyline */}
      <g fill="#b9c8dc" opacity="0.8">
        <rect x="8" y="44" width="10" height="24" />
        <rect x="20" y="38" width="8" height="30" />
        <rect x="30" y="48" width="12" height="20" />
        <rect x="150" y="42" width="9" height="26" />
        <rect x="161" y="36" width="8" height="32" />
        <rect x="171" y="46" width="14" height="22" />
        <rect x="187" y="40" width="9" height="28" />
      </g>
      <rect x="0" y="66" width="200" height="14" fill="#a9c98f" />
      <rect x="40" y="68" width="120" height="4" fill="#e7e2d6" />
      {/* Plinth */}
      <rect x="70" y="64" width="60" height="5" fill="#e6e8ec" />
      <rect x="76" y="60" width="48" height="5" fill="#f3f5f8" />
      {/* Cubic body */}
      <rect x="81" y="44" width="38" height="17" fill="#ffffff" />
      <rect x="105" y="44" width="14" height="17" fill="#dfe5ed" />
      <path d="M88,61 L88,52 Q91,47 94,52 L94,61Z" fill="#7d8ea6" />
      <path d="M97,61 L97,51 Q100,45 103,51 L103,61Z" fill="#6b7d96" />
      <path d="M106,61 L106,52 Q109,47 112,52 L112,61Z" fill="#7d8ea6" />
      {/* Dome */}
      <path d="M84,45 C84,30 91,23 100,21 C109,23 116,30 116,45Z" fill="url(#lm-khi-dome)" />
      <rect x="99.4" y="15" width="1.2" height="7" fill="#c3ccd8" />
      {/* Palms */}
      <g fill="#3f7a52">
        <rect x="55" y="50" width="1.6" height="17" fill="#8a6a46" />
        <path d="M56,50 Q48,46 44,50 Q50,47 56,51 Q62,46 68,49 Q62,46 56,50Z" />
        <rect x="144" y="52" width="1.6" height="15" fill="#8a6a46" />
        <path d="M145,52 Q137,48 133,52 Q139,49 145,53 Q151,48 157,51 Q151,48 145,52Z" />
      </g>
    </SceneSvg>
  );
}

/** Lahore — red sandstone Badshahi Mosque with white marble domes. */
function LahoreScene({ className }: SceneProps) {
  return (
    <SceneSvg className={className}>
      <Sky id="lm-lhe-sky" top="#f6d3bd" bottom="#fdf1e6" />
      <circle cx="40" cy="22" r="12" fill="#fff4e8" opacity="0.8" />
      <rect x="0" y="66" width="200" height="14" fill="#d9b088" />
      {/* Prayer hall */}
      <rect x="62" y="48" width="76" height="19" fill="#b5462f" />
      <rect x="62" y="48" width="76" height="2" fill="#c9583f" />
      <rect x="89" y="40" width="22" height="27" fill="#a63c27" />
      <path d="M94,67 L94,52 Q100,44 106,52 L106,67Z" fill="#7c2a1b" />
      <g fill="#7c2a1b">
        <path d="M68,67 L68,58 Q71,54 74,58 L74,67Z" />
        <path d="M78,67 L78,58 Q81,54 84,58 L84,67Z" />
        <path d="M116,67 L116,58 Q119,54 122,58 L122,67Z" />
        <path d="M126,67 L126,58 Q129,54 132,58 L132,67Z" />
      </g>
      {/* Marble domes */}
      <path d="M90,41 C90,31 95,27 100,26 C105,27 110,31 110,41Z" fill="#f8fafc" />
      <path d="M100,26 C105,27 110,31 110,41 L103,41Z" fill="#dfe4ea" />
      <path d="M72,49 C72,42 75,39 79,38 C83,39 86,42 86,49Z" fill="#f4f6f9" />
      <path d="M114,49 C114,42 117,39 121,38 C125,39 128,42 128,49Z" fill="#f4f6f9" />
      <rect x="99.5" y="21" width="1" height="6" fill="#d8b04a" />
      {/* Minarets */}
      {[52, 144].map((x) => (
        <g key={x}>
          <rect x={x} y="28" width="4" height="40" fill="#b5462f" />
          <rect x={x + 2} y="28" width="2" height="40" fill="#963622" />
          <rect x={x - 0.8} y="40" width="5.6" height="1.6" fill="#f1e5d8" />
          <rect x={x - 0.8} y="52" width="5.6" height="1.6" fill="#f1e5d8" />
          <path
            d={`M${x - 0.5},28 C${x - 0.5},23 ${x + 2},21 ${x + 2},21 C${x + 2},21 ${x + 4.5},23 ${x + 4.5},28Z`}
            fill="#f8fafc"
          />
        </g>
      ))}
    </SceneSvg>
  );
}

/** Multan — octagonal brick tomb with a broad white dome (Shah Rukn-e-Alam style). */
function MultanScene({ className }: SceneProps) {
  return (
    <SceneSvg className={className}>
      <Sky id="lm-mux-sky" top="#fbd9ae" bottom="#fff5e8" />
      <circle cx="165" cy="18" r="11" fill="#fff2d6" opacity="0.9" />
      <path
        d="M0,62 C40,56 70,60 100,58 C140,55 170,60 200,57 L200,80 L0,80Z"
        fill="#e9c595"
      />
      <rect x="0" y="68" width="200" height="12" fill="#ddb27c" />
      {/* Lower octagonal tier */}
      <rect x="72" y="50" width="56" height="19" fill="#c98a4b" />
      <rect x="72" y="50" width="16" height="19" fill="#dba468" />
      <rect x="112" y="50" width="16" height="19" fill="#b57a3e" />
      <g fill="#2f6fa8">
        <rect x="78" y="56" width="4" height="8" rx="2" />
        <rect x="98" y="55" width="4" height="10" rx="2" />
        <rect x="118" y="56" width="4" height="8" rx="2" />
      </g>
      {/* Corner turrets */}
      <path d="M70,51 C70,46 72,44 74,44 C76,44 78,46 78,51Z" fill="#e9cfa8" />
      <path d="M122,51 C122,46 124,44 126,44 C128,44 130,46 130,51Z" fill="#e9cfa8" />
      {/* Upper tier */}
      <rect x="81" y="40" width="38" height="11" fill="#d39a5c" />
      <rect x="81" y="40" width="38" height="1.6" fill="#2f6fa8" opacity="0.7" />
      {/* Dome */}
      <path d="M83,41 C83,26 91,19 100,17 C109,19 117,26 117,41Z" fill="#f6f0e6" />
      <path d="M100,17 C109,19 117,26 117,41 L104,41Z" fill="#e2d6c4" />
      <rect x="99.4" y="11" width="1.2" height="7" fill="#c8a25e" />
      {/* Palms */}
      <g>
        <rect x="40" y="52" width="1.6" height="16" fill="#8a6a46" />
        <path d="M41,52 Q33,48 29,52 Q35,49 41,53 Q47,48 53,51 Q47,48 41,52Z" fill="#4c7a45" />
        <rect x="160" y="54" width="1.6" height="14" fill="#8a6a46" />
        <path d="M161,54 Q153,50 149,54 Q155,51 161,55 Q167,50 173,53 Q167,50 161,54Z" fill="#4c7a45" />
      </g>
    </SceneSvg>
  );
}

/** Peshawar — battered walls and round towers of a hill fort (Bala Hisar style). */
function PeshawarScene({ className }: SceneProps) {
  const merlons = Array.from({ length: 19 }, (_, i) => 42 + i * 6.4);
  return (
    <SceneSvg className={className}>
      <Sky id="lm-pew-sky" top="#d6def3" bottom="#f4f6fc" />
      <path
        d="M0,48 L22,32 L40,40 L62,24 L84,38 L110,26 L134,38 L156,22 L180,36 L200,30 L200,80 L0,80Z"
        fill="#a7aecb"
        opacity="0.7"
      />
      <rect x="0" y="66" width="200" height="14" fill="#c7ad86" />
      {/* Battered curtain wall */}
      <path d="M40,46 L160,46 L166,68 L34,68Z" fill="#b88b5f" />
      <path d="M40,46 L160,46 L161,50 L39,50Z" fill="#c99d70" />
      {merlons.map((x) => (
        <rect key={x} x={x} y="42.5" width="3.4" height="4" fill="#b88b5f" />
      ))}
      {/* Towers */}
      {[50, 100, 150].map((x) => (
        <g key={x}>
          <path d={`M${x - 8},38 L${x + 8},38 L${x + 10},68 L${x - 10},68Z`} fill="#a87c52" />
          <path d={`M${x + 2},38 L${x + 8},38 L${x + 10},68 L${x + 3},68Z`} fill="#946a43" />
          {[-8, -3.2, 1.6, 6.4].map((dx) => (
            <rect key={dx} x={x + dx} y="34.5" width="2.6" height="4" fill="#a87c52" />
          ))}
          <rect x={x - 1.5} y="50" width="3" height="5" rx="1.5" fill="#5b4030" />
        </g>
      ))}
      <rect x="100" y="22" width="0.9" height="13" fill="#5b4030" />
      <path d="M101,22 L109,25 L101,28Z" fill="#16a34a" />
      <path d="M90,68 L90,58 Q95,52 100,58 L100,68Z" transform="translate(5 0)" fill="#5b4030" />
    </SceneSvg>
  );
}

/** Skardu — snow-capped Karakoram peaks above an alpine lake and pines. */
function SkarduScene({ className }: SceneProps) {
  return (
    <SceneSvg className={className}>
      <Sky id="lm-kdu-sky" top="#c3dcf4" bottom="#f1f7fd" />
      <path
        d="M0,58 L28,32 L44,42 L72,10 L94,38 L110,26 L132,46 L152,18 L178,44 L200,34 L200,80 L0,80Z"
        fill="#6d82a0"
      />
      <path d="M72,10 L84,24 L78,22 L72,28 L67,21 L62,23Z" fill="#ffffff" />
      <path d="M152,18 L163,31 L157,29 L151,34 L147,28 L143,29Z" fill="#ffffff" />
      <path d="M28,32 L36,39 L31,38 L27,41 L23,37Z" fill="#f1f5f9" />
      <path d="M110,26 L118,33 L113,32 L109,36 L105,32Z" fill="#f1f5f9" />
      <path d="M72,10 L94,38 L84,40 L80,30Z" fill="#5a6d8a" opacity="0.6" />
      <rect x="0" y="58" width="200" height="10" fill="#86bde3" />
      <rect x="0" y="60" width="200" height="1" fill="#ffffff" opacity="0.6" />
      <rect x="0" y="67" width="200" height="13" fill="#5f8f6a" />
      <g fill="#2f6b4f">
        {[12, 22, 34, 160, 172, 186].map((x, i) => (
          <path key={x} d={`M${x},${68 - (i % 2) * 3} l5,-14 l5,14Z`} />
        ))}
      </g>
    </SceneSvg>
  );
}

const SCENES: Record<CityId, (props: SceneProps) => React.ReactElement> = {
  islamabad: IslamabadScene,
  karachi: KarachiScene,
  lahore: LahoreScene,
  multan: MultanScene,
  peshawar: PeshawarScene,
  skardu: SkarduScene,
};

/** Decorative per-city landmark header illustration. */
export function CityLandmarkScene({
  cityId,
  className,
}: {
  cityId: CityId;
  className?: string;
}) {
  const Scene = SCENES[cityId];
  return <Scene className={className} />;
}

/**
 * Decorative hero skyline: layered mountains, low-rise city blocks and a
 * Faisal-Mosque-style silhouette. Faded into the page via a CSS mask.
 */
export function HeroSkyline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 200"
      preserveAspectRatio="xMaxYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hero-mtn-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a9bde3" />
          <stop offset="100%" stopColor="#dbe5f6" />
        </linearGradient>
        <linearGradient id="hero-mtn-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7f98c9" />
          <stop offset="100%" stopColor="#c4d2ee" />
        </linearGradient>
        <linearGradient id="hero-mosque" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d3dcec" />
        </linearGradient>
      </defs>
      <path
        d="M0,150 C60,120 110,128 160,104 C210,80 250,96 300,70 C350,44 390,66 430,52 C480,34 530,58 570,46 C600,38 620,48 640,44 L640,200 L0,200Z"
        fill="url(#hero-mtn-far)"
      />
      <path
        d="M120,170 C180,140 230,150 280,126 C330,104 380,124 430,104 C480,86 540,110 640,92 L640,200 L120,200Z"
        fill="url(#hero-mtn-near)"
        opacity="0.75"
      />
      {/* City blocks */}
      <g fill="#c3d0ea">
        <rect x="250" y="150" width="14" height="40" />
        <rect x="266" y="138" width="10" height="52" />
        <rect x="278" y="156" width="18" height="34" />
        <rect x="298" y="144" width="12" height="46" />
        <rect x="312" y="160" width="16" height="30" />
        <rect x="560" y="150" width="16" height="40" />
        <rect x="578" y="140" width="10" height="50" />
        <rect x="590" y="156" width="20" height="34" />
        <rect x="612" y="146" width="12" height="44" />
      </g>
      <g fill="#ffffff" opacity="0.55">
        <rect x="268" y="144" width="2" height="2" />
        <rect x="272" y="152" width="2" height="2" />
        <rect x="300" y="150" width="2" height="2" />
        <rect x="580" y="146" width="2" height="2" />
        <rect x="584" y="156" width="2" height="2" />
      </g>
      {/* Faisal Mosque */}
      <g>
        <rect x="402" y="52" width="4" height="128" fill="#eef2f9" />
        <rect x="404" y="52" width="2" height="128" fill="#c9d4e7" />
        <path d="M402,52 L404,32 L406,52Z" fill="#eef2f9" />
        <rect x="401" y="86" width="6" height="2.4" fill="#c9d4e7" />
        <rect x="514" y="52" width="4" height="128" fill="#eef2f9" />
        <rect x="516" y="52" width="2" height="128" fill="#c9d4e7" />
        <path d="M514,52 L516,32 L518,52Z" fill="#eef2f9" />
        <rect x="513" y="86" width="6" height="2.4" fill="#c9d4e7" />
        <rect x="428" y="84" width="3" height="96" fill="#dde5f2" />
        <path d="M428,84 L429.5,70 L431,84Z" fill="#dde5f2" />
        <rect x="489" y="84" width="3" height="96" fill="#dde5f2" />
        <path d="M489,84 L490.5,70 L492,84Z" fill="#dde5f2" />
        <path d="M414,180 L460,108 L506,180Z" fill="url(#hero-mosque)" />
        <path d="M460,108 L506,180 L472,180Z" fill="#c5d1e6" />
        <path d="M450,180 L460,160 L470,180Z" fill="#9fb0cf" />
        <rect x="400" y="176" width="120" height="8" rx="2" fill="#e4eaf5" />
      </g>
      {/* Tree line */}
      <g fill="#9fb9a8" opacity="0.9">
        <ellipse cx="350" cy="184" rx="26" ry="9" />
        <ellipse cx="385" cy="186" rx="18" ry="7" />
        <ellipse cx="545" cy="186" rx="22" ry="8" />
        <ellipse cx="620" cy="186" rx="26" ry="9" />
      </g>
      <rect x="0" y="186" width="640" height="14" fill="#dfe8f5" />
    </svg>
  );
}

/** Small string hash → 32-bit seed. */
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG (mulberry32) so SSR and client render identical paths. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * DECORATIVE sparkline. The frontend has no per-city time series yet (that
 * arrives with ../backend/), so this draws a deterministic seasonal-looking
 * wave seeded by the city id. It is NOT measured data and is hidden from
 * assistive tech; the adjacent numeric readouts are the verified values.
 */
export function DecorativeSparkline({
  seed,
  color,
  className,
}: {
  seed: string;
  color: string;
  className?: string;
}) {
  const rand = mulberry32(hashSeed(seed));
  const points = 18;
  const width = 120;
  const height = 36;
  const phase = rand() * Math.PI * 2;
  const values = Array.from({ length: points }, (_, i) => {
    const seasonal = Math.sin((i / (points - 1)) * Math.PI * 1.6 + phase) * 0.32;
    const noise = (rand() - 0.5) * 0.34;
    return 0.5 + seasonal + noise;
  });
  const min = Math.min(...values);
  const max = Math.max(...values);
  const coords = values.map((v, i) => {
    const x = (i / (points - 1)) * width;
    const y = height - 4 - ((v - min) / (max - min || 1)) * (height - 8);
    return [x, y] as const;
  });
  // Catmull-Rom → cubic Bézier smoothing.
  let line = `M${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i - 1] ?? coords[i];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    line += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  const area = `${line} L${width},${height} L0,${height}Z`;
  const gradId = `spark-${seed}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
