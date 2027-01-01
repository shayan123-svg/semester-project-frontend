import type { CityId } from "@/data/rewdp-reference";

export interface HouseholdProfile {
  houseId?: string;
  city: CityId;
  people: number;
  propertyAreaMarla: number;
  coveredArea: number;
  floors: number;
  rooms: number;
  airConditioners: number;
  airCoolers: number;
  refrigerators: number;
  ceilingFans: number;
  waterPumps: number;
  electricHeaters: number;
  geysers: number;
  ups: number;
  roomAreaSqft: number;
  otherDevices: number;
  wapdaConnection: string;
  ownerRented: string;
  meanUsageKw: number;
  medianUsageKw: number;
  p90UsageKw: number;
  maxUsageKw: number;
  cleanHours: number;
}

export interface PredictionInputs {
  city: CityId;
  household: HouseholdProfile;
  // Weather inputs
  temperature: number; // °C
  humidity: number; // %
  dew: number; // °C
  precipitation: number; // mm
  windSpeed: number; // km/h
  windDirection: number; // degrees 0-360
  pressure: number; // hPa
  solarRadiation: number; // W/m²
  solarEnergy: number; // MJ/m²
  uvIndex: number; // 0-11
  // Temporal inputs
  hour: number; // 0-23
  month: number; // 1-12
  dayOfWeek: number; // 0=Mon..6=Sun
  // Optional rolling weather context (defaults to current if omitted)
  tempRollMean3h?: number;
  tempRollMean24h?: number;
  humRollMean24h?: number;
  tempDiff1h?: number;
  tempDiff24h?: number;
  // Track B past demand lags (kW)
  usageLag1h?: number;
  usageLag2h?: number;
  usageLag3h?: number;
  usageLag24h?: number;
  usageLag48h?: number;
  usageLag168h?: number;
  usageRollMean24h?: number;
  usageRollStd24h?: number;
  usageRollMean168h?: number;
}

export type FeatureMap = Record<string, number | string>;

/**
 * Computes the exact 43 (Track A) or 53 (Track B) features matching
 * `Ml-part/src/data_pipeline.py` without any backend round-trip.
 */
export function buildFeatureMap(input: PredictionInputs): FeatureMap {
  const { household: h } = input;
  const t = input.temperature;
  const hum = Math.min(Math.max(input.humidity, 0), 100);
  const dew = Math.min(input.dew, t);
  const wind = Math.max(input.windSpeed, 0);

  const cdh = Math.max(t - 24.0, 0.0);
  const cdh26 = Math.max(t - 26.0, 0.0);
  const hdh = Math.max(18.0 - t, 0.0);
  const hdh20 = Math.max(20.0 - t, 0.0);
  const vaporPress = (hum / 100.0) * 6.105 * Math.exp((17.27 * t) / (237.7 + t));
  const apparentTemp = t + 0.33 * vaporPress - 0.7 * wind - 4.0;

  const hourRad = (2.0 * Math.PI * input.hour) / 24.0;
  const wdayRad = (2.0 * Math.PI * input.dayOfWeek) / 7.0;
  const monthRad = (2.0 * Math.PI * (input.month - 1.0)) / 12.0;
  const windRad = (2.0 * Math.PI * input.windDirection) / 360.0;

  const isWeekend = input.dayOfWeek >= 5 ? 1 : 0;
  const isPeakHour = input.hour >= 13 && input.hour <= 22 ? 1 : 0;

  const roomsSafe = Math.max(h.rooms, 1.0);
  const peoplePerRoom = h.people / roomsSafe;
  const acPerRoom = h.airConditioners / roomsSafe;
  const coolingCap = h.airConditioners * 1.5 + h.airCoolers * 0.3 + h.ceilingFans * 0.08;
  const heatingCap = h.electricHeaters * 1.5 + h.geysers * 1.0;

  const lag1 = input.usageLag1h ?? h.meanUsageKw;
  const lag2 = input.usageLag2h ?? lag1;
  const lag3 = input.usageLag3h ?? lag1;
  const lag24 = input.usageLag24h ?? h.meanUsageKw;
  const lag48 = input.usageLag48h ?? lag24;
  const lag168 = input.usageLag168h ?? lag24;
  const rollMean24 = input.usageRollMean24h ?? (lag1 + lag24) / 2.0;
  const rollStd24 = input.usageRollStd24h ?? Math.max(Math.abs(lag1 - lag24) * 0.5, 0.12);
  const rollMean168 = input.usageRollMean168h ?? h.meanUsageKw;

  return {
    // Weather base (9)
    temperature: t,
    humidity: hum,
    dew,
    precipitation: Math.max(input.precipitation, 0),
    wind_speed: wind,
    pressure: input.pressure,
    solar_radiation: Math.max(input.solarRadiation, 0),
    solar_energy: Math.max(input.solarEnergy, 0),
    uv_index: Math.max(input.uvIndex, 0),

    // Weather engineered (10)
    temp_sq: t * t,
    cooling_degree_hours: cdh,
    heating_degree_hours: hdh,
    temp_x_humidity: (t * hum) / 100.0,
    apparent_temp: apparentTemp,
    temp_roll_mean_3h: input.tempRollMean3h ?? t,
    temp_roll_mean_24h: input.tempRollMean24h ?? t,
    hum_roll_mean_24h: input.humRollMean24h ?? hum,
    temp_diff_1h: input.tempDiff1h ?? 0.0,
    temp_diff_24h: input.tempDiff24h ?? 0.0,

    // Metadata numericals (19)
    "No. of people (Temp+Perm)": h.people,
    "Property Area (Marla)": h.propertyAreaMarla,
    "Covered Area": h.coveredArea,
    "No of Floors": h.floors,
    "No. of rooms": h.rooms,
    "Air Conditioners": h.airConditioners,
    "Air Coolers": h.airCoolers,
    Refrigerators: h.refrigerators,
    "Celling Fans": h.ceilingFans,
    "Water Pumps": h.waterPumps,
    "Electric heaters": h.electricHeaters,
    Geysers: h.geysers,
    "UPS ": h.ups,
    room_area_sqft: h.roomAreaSqft,
    other_devices_count: h.otherDevices,
    people_per_room: peoplePerRoom,
    ac_per_room: acPerRoom,
    cooling_capacity_index: coolingCap,
    heating_capacity_index: heatingCap,

    // Interactions & base load (8)
    ac_x_cdh: h.airConditioners * cdh,
    heater_x_hdh: h.electricHeaters * hdh,
    cdh_26: cdh26,
    ac_x_cdh_26: h.airConditioners * cdh26,
    ac_x_apparent: h.airConditioners * Math.max(apparentTemp - 26.0, 0.0),
    hdh_20: hdh20,
    heater_x_hdh_20: h.electricHeaters * hdh20,
    base_load_index:
      h.people * 0.08 +
      h.refrigerators * 0.15 +
      h.ceilingFans * 0.025 +
      h.waterPumps * 0.08,

    // Cyclical & time (10)
    wind_direction_sin: Math.sin(windRad),
    wind_direction_cos: Math.cos(windRad),
    hour_sin: Math.sin(hourRad),
    hour_cos: Math.cos(hourRad),
    weekday_sin: Math.sin(wdayRad),
    weekday_cos: Math.cos(wdayRad),
    month_sin: Math.sin(monthRad),
    month_cos: Math.cos(monthRad),
    is_weekend: isWeekend,
    is_peak_hour: isPeakHour,

    // Categoricals (3 for user-house models; house_id optional)
    city: input.city,
    house_id: h.houseId ?? "custom_user_house",
    "Wapda Connection type": h.wapdaConnection,
    "Owner/Rented": h.ownerRented,

    // Track B past-only demand lags (10)
    usage_lag_1h: lag1,
    usage_lag_2h: lag2,
    usage_lag_3h: lag3,
    usage_lag_24h: lag24,
    usage_lag_48h: lag48,
    usage_lag_168h: lag168,
    usage_roll_mean_24h: rollMean24,
    usage_roll_std_24h: rollStd24,
    usage_roll_mean_168h: rollMean168,
    usage_diff_1h_24h: lag1 - lag24,
  };
}
