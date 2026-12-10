
"use client";

import { useCallback, useEffect, useState } from "react";
import {Cloud, CloudFog,CloudLightning,CloudRain,CloudSnow,CloudSun,LoaderCircle,MapPin,RefreshCw,Sun,} from "lucide-react";

interface WeatherData {
  temperature: number;
  feelsLike: number;
  condition: string;
  location: string;
  weatherCode: number;
  isDay: boolean;
}

interface WeatherApiResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    is_day: number;
  };
}

interface LocationApiResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
}

function getWeatherInfo(code: number, isDay: boolean) {
  if (code === 0) {
    return {
      condition: "Clear",
      Icon: isDay ? Sun : Cloud,
    };
  }

  if (code <= 3) {
    return {
      condition: "Partly cloudy",
      Icon: isDay ? CloudSun : Cloud,
    };
  }

  if (code === 45 || code === 48) {
    return { condition: "Foggy", Icon: CloudFog };
  }

  if (code >= 51 && code <= 67) {
    return { condition: "Drizzle / Rain", Icon: CloudRain };
  }

  if (code >= 71 && code <= 77) {
    return { condition: "Snow", Icon: CloudSnow };
  }

  if (code >= 80 && code <= 82) {
    return { condition: "Rain showers", Icon: CloudRain };
  }

  if (code === 85 || code === 86) {
    return { condition: "Snow showers", Icon: CloudSnow };
  }

  if (code >= 95) {
    return { condition: "Thunderstorm", Icon: CloudLightning };
  }

  return { condition: "Weather update", Icon: Cloud };
}

export default function WeatherStatus() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState(false);

  const fetchWeather = useCallback(async () => {
    if (!navigator.geolocation) {
      setError("Location unavailable");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const weatherUrl = new URL(
            "https://api.open-meteo.com/v1/forecast",
          );

          weatherUrl.search = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
            current:
              "temperature_2m,apparent_temperature,weather_code,is_day",
            timezone: "auto",
          }).toString();

          const [weatherResponse, locationResponse] = await Promise.all([
            fetch(weatherUrl.toString()),
            fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
            ),
          ]);

          if (!weatherResponse.ok) {
            throw new Error("Weather service unavailable");
          }

          const weatherData =
            (await weatherResponse.json()) as WeatherApiResponse;

          let location = "Your location";

          if (locationResponse.ok) {
            const locationData =
              (await locationResponse.json()) as LocationApiResponse;

            location =
              locationData.city ||
              locationData.locality ||
              locationData.principalSubdivision ||
              location;
          }

          const current = weatherData.current;

          setWeather({
            temperature: Math.round(current.temperature_2m),
            feelsLike: Math.round(current.apparent_temperature),
            condition: getWeatherInfo(
              current.weather_code,
              current.is_day === 1,
            ).condition,
            weatherCode: current.weather_code,
            isDay: current.is_day === 1,
            location,
          });

          setEnabled(true);
        } catch {
          setError("Unable to load weather");
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        setLoading(false);

        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError("Location permission denied");
        } else {
          setError("Unable to detect location");
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 30 * 60 * 1000,
      },
    );
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const interval = window.setInterval(
      fetchWeather,
      30 * 60 * 1000,
    );

    return () => window.clearInterval(interval);
  }, [enabled, fetchWeather]);

  const weatherInfo = weather
    ? getWeatherInfo(weather.weatherCode, weather.isDay)
    : null;

  const WeatherIcon = weatherInfo?.Icon;

  return (
    <div className="flex items-center">
      {weather ? (
        <button
          type="button"
          onClick={fetchWeather}
          disabled={loading}
          title={`Feels like ${weather.feelsLike}°C`}
          className="group flex items-center gap-1.5 text-[#14243A] transition-colors hover:text-[#C62828]"
        >
          {WeatherIcon && <WeatherIcon size={16} strokeWidth={2} />}

          <span className="text-[10px] font-bold tabular-nums">
            {weather.temperature}°C
          </span>

          <span className="hidden text-[10px] font-semibold sm:inline">
            {weather.location}
          </span>

          <RefreshCw
            size={11}
            className={`hidden opacity-0 transition-opacity group-hover:opacity-100 sm:block ${
              loading ? "animate-spin opacity-100" : ""
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={fetchWeather}
          disabled={loading}
          title={error || "Click to get local weather"}
          className="flex items-center gap-1.5 text-[#14243A] transition-colors hover:text-[#C62828]"
        >
          {loading ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <MapPin size={14} />
          )}

          <span className="text-[10px] font-semibold">
            {loading ? "Loading..." : error || "Local weather"}
          </span>
        </button>
      )}
    </div>
  );
}
