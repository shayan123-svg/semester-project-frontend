export type CityId =
  | "islamabad"
  | "karachi"
  | "lahore"
  | "multan"
  | "peshawar"
  | "skardu";

export type WeatherVariable =
  | "temperature"
  | "humidity"
  | "dew"
  | "precipitation"
  | "wind_speed"
  | "wind_direction"
  | "pressure"
  | "solar_radiation"
  | "solar_energy"
  | "uv_index";

export interface CityBaseline {
  id: CityId;
  name: string;
  climateZone: string;
  chartColorVar: string;
  chartColorHex: string;
  households: number;
  houseRange: string;
  weatherRecords: number;
  tempMeanC: number;
  tempMinC: number;
  tempMaxC: number;
  humidityMeanPct: number;
  windMeanKmh: number;
  totalPrecipMm: number;
  maxSolarWm2: number;
  meanUsageKw: number | null;
  qualityNotes: string;
}

/**
 * Verified baseline telemetry from `../Ml-part/presentation/project_audit_report.md`
 * and `speaker_notes.md`. Null fields mark values not yet served by `../backend/`.
 */
export const REWDP_CITY_BASELINES: CityBaseline[] = [
  {
    id: "islamabad",
    name: "Islamabad",
    climateZone: "Subtropical Foothills",
    chartColorVar: "var(--chart-1)",
    chartColorHex: "#0d9488",
    households: 10,
    houseRange: "House41 – House50",
    weatherRecords: 12456,
    tempMeanC: 22.76,
    tempMinC: 1.5,
    tempMaxC: 42.3,
    humidityMeanPct: 61.75,
    windMeanKmh: 7.22,
    totalPrecipMm: 2415.0,
    maxSolarWm2: 1067.0,
    meanUsageKw: 0.62,
    qualityNotes: "44 duplicate timestamp rows flagged in islamabad_House48.csv; 2,606 dead-streak hours removed during cleaning.",
  },
  {
    id: "karachi",
    name: "Karachi",
    climateZone: "Coastal Maritime",
    chartColorVar: "var(--chart-3)",
    chartColorHex: "#2563eb",
    households: 10,
    houseRange: "House31 – House40",
    weatherRecords: 12456,
    tempMeanC: 27.78,
    tempMinC: 9.0,
    tempMaxC: 41.0,
    humidityMeanPct: 60.67,
    windMeanKmh: 14.33,
    totalPrecipMm: 311.3,
    maxSolarWm2: 1060.9,
    meanUsageKw: 0.96,
    qualityNotes:
      "Isolated pressure spike (1079.0 on 2024-05-04); 22,949 duplicate timestamp rows in karachi_House38.csv.",
  },
  {
    id: "lahore",
    name: "Lahore",
    climateZone: "Semi-Arid Monsoon Plains",
    chartColorVar: "var(--chart-4)",
    chartColorHex: "#e1543f",
    households: 10,
    houseRange: "House1 – House10",
    weatherRecords: 12456,
    tempMeanC: 25.62,
    tempMinC: 4.9,
    tempMaxC: 45.1,
    humidityMeanPct: 65.28,
    windMeanKmh: 4.84,
    totalPrecipMm: 1752.1,
    maxSolarWm2: 994.4,
    meanUsageKw: 1.05,
    qualityNotes:
      "Split-meter duplicate pairs in lahore_House8.csv (722 valid groups); peak observed load 18.90 kW in lahore_House6.",
  },
  {
    id: "multan",
    name: "Multan",
    climateZone: "Hyper-Arid Southern Plains",
    chartColorVar: "var(--chart-2)",
    chartColorHex: "#d97706",
    households: 10,
    houseRange: "House11 – House20",
    weatherRecords: 12456,
    tempMeanC: 27.1,
    tempMinC: 3.8,
    tempMaxC: 48.0,
    humidityMeanPct: 61.74,
    windMeanKmh: 6.19,
    totalPrecipMm: 644.4,
    maxSolarWm2: 1007.7,
    meanUsageKw: 0.76,
    qualityNotes: "360 duplicate timestamp rows in multan_House17.csv; highest peak temperature (48.0°C).",
  },
  {
    id: "peshawar",
    name: "Peshawar",
    climateZone: "Semi-Arid Basin",
    chartColorVar: "var(--chart-5)",
    chartColorHex: "#8b5cf6",
    households: 10,
    houseRange: "House21 – House30",
    weatherRecords: 12456,
    tempMeanC: 24.06,
    tempMinC: -1.0,
    tempMaxC: 43.1,
    humidityMeanPct: 57.92,
    windMeanKmh: 9.46,
    totalPrecipMm: 1177.6,
    maxSolarWm2: 1018.1,
    meanUsageKw: 0.69,
    qualityNotes:
      "10 exact SHA-256 duplicate CSV files excluded during deduplication; 4 dew > temperature weather rows retained.",
  },
  {
    id: "skardu",
    name: "Skardu",
    climateZone: "High-Altitude Alpine",
    chartColorVar: "var(--chart-6)",
    chartColorHex: "#16a34a",
    households: 9,
    houseRange: "House51 – House59",
    weatherRecords: 12456,
    tempMeanC: 17.15,
    tempMinC: -11.0,
    tempMaxC: 39.0,
    humidityMeanPct: 61.56,
    windMeanKmh: 3.62,
    totalPrecipMm: 2341.4,
    maxSolarWm2: 1034.1,
    meanUsageKw: 0.50,
    qualityNotes:
      "9 households (no House60 in official archive); 60-record hourly timestamp clusters in House53/House58.",
  },
];

export const REWDP_DATASET_SUMMARY = {
  totalCities: 6,
  uniqueHouseholds: 59,
  totalWeatherRows: 74736,
  cleanedEnergyRows: 30021087,
  rawEnergyRows: 30707062,
  rawHourlyRows: 482515,
  cleanedHourlyRows: 456224,
  nsampleRows: 118000,
  coverageStart: "2023-07-01",
  coverageEnd: "2024-11-30",
  weatherVariablesCount: 10,
  metadataColumns: 46,
} as const;

export const WEATHER_VARIABLE_LABELS: Record<WeatherVariable, { label: string; unit: string }> = {
  temperature: { label: "Temperature", unit: "°C" },
  humidity: { label: "Relative Humidity", unit: "%" },
  dew: { label: "Dew Point", unit: "°C" },
  precipitation: { label: "Precipitation", unit: "mm" },
  wind_speed: { label: "Wind Speed", unit: "km/h" },
  wind_direction: { label: "Wind Direction", unit: "deg" },
  pressure: { label: "Atmospheric Pressure", unit: "hPa" },
  solar_radiation: { label: "Solar Radiation", unit: "W/m²" },
  solar_energy: { label: "Solar Energy", unit: "MJ/m²" },
  uv_index: { label: "UV Index", unit: "idx" },
};
