import type { CityId } from "@/data/rewdp-reference";

export interface CityCoordinates {
  lat: number;
  lon: number;
  landmark: string;
}

export const CITY_COORDINATES: Record<CityId, CityCoordinates> = {
  islamabad: { lat: 33.6844, lon: 73.0479, landmark: "Faisal Mosque & Margalla Hills" },
  karachi: { lat: 24.8607, lon: 67.0011, landmark: "Mazar-e-Quaid" },
  lahore: { lat: 31.5204, lon: 74.3587, landmark: "Badshahi Mosque" },
  multan: { lat: 30.1575, lon: 71.5249, landmark: "Tomb of Shah Rukn-e-Alam" },
  peshawar: { lat: 34.0151, lon: 71.5249, landmark: "Bab-e-Khyber" },
  skardu: { lat: 35.2971, lon: 75.6333, landmark: "Shangrila Lake & Karakoram" },
};

export interface LiveWeatherData {
  city: CityId;
  temperature: number;
  humidity: number;
  dewPoint: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  solarRadiation: number;
  uvIndex: number;
  weatherCode: number;
  weatherLabel: string;
  isDay: boolean;
  localTimeIso: string;
  hour: number;
  month: number;
  dayOfWeek: number; // 0=Mon..6=Sun
  source: "open-meteo";
}

function describeWmoCode(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog / Haze";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain Showers";
  if (code >= 95) return "Thunderstorm";
  return "Fair";
}

/**
 * Fetches live current weather for a Pakistani city directly from Open-Meteo
 * (free, no API key required, CORS-enabled).
 */
export async function fetchLiveCityWeather(city: CityId): Promise<LiveWeatherData> {
  const { lat, lon } = CITY_COORDINATES[city];
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "dew_point_2m",
      "precipitation",
      "surface_pressure",
      "wind_speed_10m",
      "wind_direction_10m",
      "shortwave_radiation",
      "weather_code",
      "is_day",
    ].join(","),
    hourly: "uv_index",
    forecast_days: "1",
    timezone: "Asia/Karachi",
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Weather API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    current: {
      time: string;
      temperature_2m: number;
      relative_humidity_2m: number;
      dew_point_2m?: number;
      precipitation?: number;
      surface_pressure?: number;
      wind_speed_10m?: number;
      wind_direction_10m?: number;
      shortwave_radiation?: number;
      weather_code?: number;
      is_day?: number;
    };
    hourly?: {
      time: string[];
      uv_index?: number[];
    };
  };

  const cur = data.current;
  const parsedTime = new Date(cur.time);
  const hour = Number.isNaN(parsedTime.getTime()) ? 12 : parsedTime.getHours();
  const month = Number.isNaN(parsedTime.getTime()) ? 6 : parsedTime.getMonth() + 1;
  // JS getDay(): 0=Sun..6=Sat -> convert to Python 0=Mon..6=Sun
  const jsDay = Number.isNaN(parsedTime.getTime()) ? 2 : parsedTime.getDay();
  const dayOfWeek = (jsDay + 6) % 7;

  const uv =
    data.hourly?.uv_index && data.hourly.uv_index[hour] !== undefined
      ? Number(data.hourly.uv_index[hour])
      : Math.min(11, Math.round((cur.shortwave_radiation ?? 0) / 100));

  const temp = Number(cur.temperature_2m);
  const hum = Number(cur.relative_humidity_2m);
  const dew =
    cur.dew_point_2m !== undefined
      ? Number(cur.dew_point_2m)
      : Number((temp - (100 - hum) / 5).toFixed(1));

  return {
    city,
    temperature: temp,
    humidity: hum,
    dewPoint: Math.min(dew, temp),
    precipitation: Number(cur.precipitation ?? 0),
    windSpeed: Number(cur.wind_speed_10m ?? 5),
    windDirection: Number(cur.wind_direction_10m ?? 180),
    pressure: Number(cur.surface_pressure ?? 1010),
    solarRadiation: Number(cur.shortwave_radiation ?? 0),
    uvIndex: uv,
    weatherCode: Number(cur.weather_code ?? 0),
    weatherLabel: describeWmoCode(Number(cur.weather_code ?? 0)),
    isDay: cur.is_day === 1,
    localTimeIso: cur.time,
    hour,
    month,
    dayOfWeek,
    source: "open-meteo",
  };
}
