import sharp from "sharp";

interface WttrData {
  areaName: string;
  areaCountry: string;
  areaLatitude: number | string;
  areaLongitude: number | string;
}

export interface TodayData {
  wttr: WttrData;
  sleep: {
    answer: string;
    date: string;
  };
  wordle: {
    shareText: string;
    date: string;
  };
  letterboxd: {
    letterboxdUri: string;
    watchedDate: string;
    movieName: string;
  };
}

let cachedToday: TodayData | null = null;

export async function getToday(): Promise<TodayData> {
  try {
    const response = await fetch(`${import.meta.env.DEVON_URL}/today`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) {
      throw new Error(`devon returned ${response.status}`);
    }
    const data: TodayData = await response.json();
    cachedToday = data;
    return data;
  } catch (error) {
    if (cachedToday) {
      console.error(
        "failed to fetch devon /today, serving cached fallback:",
        error,
      );
      return cachedToday;
    }
    throw error;
  }
}

let cachedCoords: { lat: number | string; lon: number | string } = {
  lat: 0,
  lon: 0,
};
let cachedMap = "";
export async function getMapUrl(wttr: WttrData) {
  const lon = wttr.areaLongitude;
  const lat = wttr.areaLatitude;
  if (cachedMap && cachedCoords.lat === lat && cachedCoords.lon === lon) {
    return cachedMap;
  }

  const url = `https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/${lon},${lat},10,0/1280x380@2x?access_token=${import.meta.env.MAPBOX_KEY}`;
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const compressedBuffer = await sharp(buffer)
    .toFormat("webp", { quality: 67 })
    .toBuffer();
  cachedMap = `data:image/webp;base64,${compressedBuffer.toString("base64")}`;
  cachedCoords = { lat, lon };
  return cachedMap;
}
