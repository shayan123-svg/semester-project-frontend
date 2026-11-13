"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  CloudSun,
  Waves,
  Sun,
  ThermometerSun,
  Wind,
  MountainSnow,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import {
  REWDP_CITY_BASELINES,
  type CityBaseline,
  type CityId,
} from "@/data/rewdp-reference";
import { useAguiStore } from "@/store/agui-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CITY_ZONE_ICONS: Record<CityId, LucideIcon> = {
  islamabad: CloudSun,
  karachi: Waves,
  lahore: Sun,
  multan: ThermometerSun,
  peshawar: Wind,
  skardu: MountainSnow,
};

/** Shared per-city climate-zone icon lookup (used across pages for graphical identity). */
export function ZoneIcon({
  cityId,
  className,
}: {
  cityId: CityId;
  className?: string;
}) {
  const Icon = CITY_ZONE_ICONS[cityId];
  return <Icon className={className} aria-hidden="true" />;
}

/**
 * Stylized geographic reference of Pakistan (simplified outline, not survey-accurate)
 * in an equirectangular projection space used only for relative city positioning.
 */
const CITY_GEO: Record<CityId, { x: number; y: number }> = {
  islamabad: { x: 259, y: 97 },
  karachi: { x: 130, y: 346 },
  lahore: { x: 286, y: 157 },
  multan: { x: 225, y: 195 },
  peshawar: { x: 227, y: 87 },
  skardu: { x: 314, y: 51 },
};

const PAKISTAN_OUTLINE =
  "M30,339 L141,348 L169,374 L215,300 L270,203 L290,173 L301,136 L333,102 L360,45 L320,0 L279,6 L227,31 L222,65 L179,131 L115,167 L77,203 L38,249 L19,295 Z";

/** Interactive stylized Pakistan map synchronizing `selectedCity` across AG-UI shared state. */
export function PakistanCityMap() {
  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  const handleSelect = (cityId: CityId, name: string) => {
    updateSharedStateLocal({ selectedCity: cityId }, "Pakistan map");
    toast.success(`Shared state scope: ${name}`);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Six-City Geographic Scope</CardTitle>
        <CardDescription>
          Stylized map of Pakistan — click a city node to focus the AG-UI shared
          state used for energy prediction.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center">
        <svg
          viewBox="0 0 360 380"
          className="h-auto w-full max-w-[340px]"
          role="img"
          aria-label="Stylized map of Pakistan with the six REWD-P cities"
        >
          <defs>
            <linearGradient id="pak-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--chart-3)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <path
            d={PAKISTAN_OUTLINE}
            fill="url(#pak-fill)"
            stroke="var(--glass-border)"
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ filter: "drop-shadow(0 6px 16px rgba(15,23,42,0.12))" }}
          />
          {REWDP_CITY_BASELINES.map((city) => {
            const geo = CITY_GEO[city.id];
            const active = selectedCity === city.id;
            const dimmed = selectedCity !== "all" && !active;
            return (
              <motion.g
                key={city.id}
                onClick={() => handleSelect(city.id, city.name)}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: dimmed ? 0.35 : 1, scale: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 20 }}
                className="cursor-pointer"
                style={{ transformOrigin: `${geo.x}px ${geo.y}px` }}
                whileHover={{ scale: 1.25 }}
                tabIndex={0}
                role="button"
                aria-label={`Focus ${city.name}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(city.id, city.name);
                  }
                }}
              >
                {active ? (
                  <motion.circle
                    cx={geo.x}
                    cy={geo.y}
                    r={14}
                    fill={city.chartColorHex}
                    opacity={0.25}
                    animate={{ r: [10, 16, 10], opacity: [0.3, 0.08, 0.3] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                ) : null}
                <circle
                  cx={geo.x}
                  cy={geo.y}
                  r={active ? 6.5 : 5}
                  fill={city.chartColorHex}
                  stroke="white"
                  strokeWidth={2}
                />
                <text
                  x={geo.x + 10}
                  y={geo.y + 4}
                  fontSize="11"
                  fontWeight={active ? 700 : 500}
                  fill="var(--foreground)"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {city.name}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </CardContent>
    </Card>
  );
}

/** Max verified mean usage among cities, for the relative-demand mini bars. */
const MAX_MEAN_KW = Math.max(
  ...REWDP_CITY_BASELINES.map((c) => c.meanUsageKw ?? 0)
);

/** Six-city climate & demand strip with per-zone weather icons and relative demand bars. */
export function CityEnergyStrip() {
  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {REWDP_CITY_BASELINES.map((city, index) => (
        <CityEnergyCard
          key={city.id}
          city={city}
          index={index}
          active={selectedCity === city.id}
          onSelect={() => {
            updateSharedStateLocal({ selectedCity: city.id }, "City energy strip");
            toast.success(`Shared state scope: ${city.name}`);
          }}
        />
      ))}
    </div>
  );
}

function CityEnergyCard({
  city,
  index,
  active,
  onSelect,
}: {
  city: CityBaseline;
  index: number;
  active: boolean;
  onSelect: () => void;
}) {
  const Icon = CITY_ZONE_ICONS[city.id];
  const demandPct =
    city.meanUsageKw !== null ? Math.round((city.meanUsageKw / MAX_MEAN_KW) * 100) : null;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 26, delay: 0.05 * index }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      aria-pressed={active}
      className={cn(
        "glass-panel group flex flex-col items-start gap-2 rounded-2xl p-3.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
      style={
        active
          ? { boxShadow: `0 0 0 2px ${city.chartColorHex}66, var(--glass-shadow)` }
          : undefined
      }
    >
      <div className="flex w-full items-center justify-between">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
          style={{ backgroundColor: `${city.chartColorHex}1f`, color: city.chartColorHex }}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {city.id}
        </span>
      </div>

      <div>
        <p className="text-[13px] font-semibold text-foreground">{city.name}</p>
        <p className="text-[11px] leading-snug text-muted-foreground">
          {city.climateZone}
        </p>
      </div>

      <div className="flex w-full items-baseline justify-between font-mono text-[11px] tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">
          {city.tempMeanC.toFixed(1)}°C
        </span>
        {city.meanUsageKw !== null ? (
          <span>{city.meanUsageKw.toFixed(2)} kW</span>
        ) : (
          <span className="text-status-warning">pending API</span>
        )}
      </div>

      {/* Relative verified mean demand bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
        {demandPct !== null ? (
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: city.chartColorHex }}
            initial={{ width: 0 }}
            animate={{ width: `${demandPct}%` }}
            transition={{ duration: 0.7, delay: 0.2 + index * 0.05, ease: "easeOut" }}
          />
        ) : null}
      </div>
    </motion.button>
  );
}

/** Bottom-of-overview geographic section combining map + climate strip. */
export function GeographySection() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <RiseIn delay={6} className="lg:col-span-1">
        <PakistanCityMap />
      </RiseIn>
      <RiseIn delay={7} className="lg:col-span-2">
        <div className="flex h-full flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-semibold tracking-tight text-foreground">
                Climate & Demand Profiles
              </h2>
              <p className="text-[13px] text-muted-foreground">
                Verified audit baselines per city — the geographic inputs to the
                energy prediction models.
              </p>
            </div>
            <Link href="/explorer" className="hidden sm:block">
              <Button variant="ghost" size="sm">
                Full audit
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          <CityEnergyStrip />
        </div>
      </RiseIn>
    </div>
  );
}

/** Spring entrance wrapper (shared pattern with the dashboard). */
function RiseIn({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: 0.05 * delay,
      }}
    >
      {children}
    </motion.div>
  );
}
