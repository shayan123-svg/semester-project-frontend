"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CloudSun,
  Globe,
  MapPin,
  MountainSnow,
  Sun,
  ThermometerSun,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";
import {
  REWDP_CITY_BASELINES,
  type CityBaseline,
  type CityId,
} from "@/data/rewdp-reference";
import { useAguiStore } from "@/store/agui-store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GlassSegmented } from "@/components/ui/glass-segmented";
import { DecorativeSparkline } from "@/components/features/landmark-art";
import { Pakistan3DCanvas } from "@/components/features/pakistan-3d-map";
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

const CITY_PHOTO_LABELS: Record<CityId, string> = {
  islamabad: "Faisal Mosque in Islamabad against the Margalla Hills",
  karachi: "Mazar-e-Quaid mausoleum in Karachi",
  lahore: "Badshahi Mosque in Lahore",
  multan: "Tomb of Shah Rukn-e-Alam in Multan",
  peshawar: "Bab-e-Khyber gateway in Peshawar",
  skardu: "Shangrila Lake and Karakoram mountains in Skardu",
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

/** Interactive 3D/2D Pakistan map synchronizing `selectedCity` across AG-UI shared state. */
export function PakistanCityMap() {
  const [viewMode, setViewMode] = React.useState<"3d" | "2d">("3d");
  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  const handleSelect = (cityId: CityId, name: string) => {
    updateSharedStateLocal({ selectedCity: cityId }, "Pakistan 3D map");
    toast.success(`Shared state scope: ${name}`);
  };

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <Globe className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle>Six-City Geographic Scope</CardTitle>
            <CardDescription>
              Interactive 3D map of Pakistan (real geoBoundaries relief) — drag
              to tilt or click any city node.
            </CardDescription>
          </div>
        </div>
        <GlassSegmented
          ariaLabel="Map projection mode"
          layoutId="map-view-mode"
          variant="primary"
          size="sm"
          className="shrink-0"
          value={viewMode}
          onChange={(v) => setViewMode(v as "3d" | "2d")}
          options={[
            { value: "3d", label: "3D View" },
            { value: "2d", label: "2D View" },
          ]}
        />
      </CardHeader>

      <CardContent className="relative flex flex-1 items-center justify-center overflow-hidden pt-4">
        {/* Soft glowing telemetry backdrop behind the 3D WebGL stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-2xl bg-gradient-to-br from-sky-200/45 via-blue-100/25 to-indigo-200/45 dark:from-sky-900/25 dark:via-slate-900/35 dark:to-indigo-950/35"
        />

        {/* Floating frosted summary badge */}
        <div className="glass-pop pointer-events-none absolute top-7 left-7 z-20 flex flex-col gap-1.5 rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Pakistan</span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            6 Cities · 1 Unified View
          </p>
          <div className="flex items-end gap-1 pt-0.5" aria-hidden="true">
            {REWDP_CITY_BASELINES.map((c, idx) => (
              <span
                key={c.id}
                className="w-1.5 rounded-full"
                style={{
                  height: `${10 + ((idx * 5 + 4) % 14)}px`,
                  backgroundColor: c.chartColorHex,
                  opacity: 0.85,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 w-full">
          <Pakistan3DCanvas
            viewMode={viewMode}
            selectedCity={selectedCity}
            onSelectCity={handleSelect}
          />
        </div>
      </CardContent>
    </Card>
  );
}

/** Six-city climate & demand strip with real Wikimedia city landmark photos and sparklines. */
export function CityEnergyStrip() {
  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {REWDP_CITY_BASELINES.map((city, index) => (
        <CityEnergyCard
          key={city.id}
          city={city}
          index={index}
          active={selectedCity === city.id}
          onSelect={() => {
            updateSharedStateLocal(
              { selectedCity: city.id },
              "City energy strip"
            );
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

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 280,
        damping: 26,
        delay: 0.05 * index,
      }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={active}
      className={cn(
        "glass-panel group flex flex-col justify-between gap-2.5 rounded-2xl p-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
      style={
        active
          ? {
              boxShadow: `0 0 0 2px ${city.chartColorHex}88, var(--glass-shadow)`,
            }
          : undefined
      }
    >
      <div className="w-full">
        {/* Real city landmark photograph */}
        <div className="relative h-[82px] w-full overflow-hidden rounded-xl border border-white/60 bg-slate-200/60 shadow-inner dark:border-white/[0.08]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/cities/${city.id}.jpg`}
            alt={CITY_PHOTO_LABELS[city.id]}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/15 via-transparent to-white/15"
          />
        </div>

        <div className="mt-2.5 px-1">
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: city.chartColorHex }}
            />
            <p className="text-[13.5px] font-semibold text-foreground">
              {city.name}
            </p>
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{city.climateZone}</span>
          </div>
        </div>
      </div>

      {/* Bottom temperature + decorative sparkline + verified demand kW */}
      <div className="flex w-full items-end justify-between gap-2 px-1 pt-1">
        <span className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
          {city.tempMeanC.toFixed(1)}°C
        </span>

        <DecorativeSparkline
          seed={city.id}
          color={city.chartColorHex}
          className="h-8 flex-1 max-w-[96px]"
        />

        <span
          className="font-mono text-[12.5px] font-semibold tabular-nums text-foreground"
          title={
            city.meanUsageKw === null
              ? "Verified city mean demand pending backend aggregation"
              : `${city.name} verified audit mean demand`
          }
        >
          {city.meanUsageKw !== null
            ? `${city.meanUsageKw.toFixed(2)} kW`
            : "—"}
        </span>
      </div>
    </motion.button>
  );
}

/** Bottom-of-overview geographic section combining 3D map + climate strip inside cards. */
export function GeographySection() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <RiseIn delay={6} className="lg:col-span-5">
        <PakistanCityMap />
      </RiseIn>
      <RiseIn delay={7} className="lg:col-span-7">
        <Card className="flex h-full flex-col">
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/14 text-amber-600 dark:text-amber-400">
                <CloudSun className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Climate & Demand Profiles</CardTitle>
                <CardDescription>
                  Verified audit baselines per city — the geographic inputs to
                  the energy prediction models.
                </CardDescription>
              </div>
            </div>
            <Link href="/explorer" className="shrink-0">
              <Button variant="ghost" size="sm">
                Full audit
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex-1">
            <CityEnergyStrip />
          </CardContent>
        </Card>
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
