const GEOCODE_ENDPOINT = "https://nominatim.openstreetmap.org/search";

function repairMojibake(value) {
  if (!value || !/[ÃÂ]/.test(value)) {
    return value;
  }

  try {
    const bytes = Uint8Array.from([...value].map((character) => character.charCodeAt(0)));
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return value;
  }
}

export function normalizeLocationLabel(location) {
  if (!location) {
    return "";
  }

  const repairedLocation = repairMojibake(location).replace(/\s+/g, " ").trim();
  const segments = repairedLocation
    .split(/[\/,|-]/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  return segments.at(-1) ?? repairedLocation;
}

export function buildGeocodeCacheKey(location) {
  return normalizeLocationLabel(location).toLowerCase();
}

export function hasGeocodeCacheKey(cache, key) {
  return Object.prototype.hasOwnProperty.call(cache, key);
}

export async function geocodeLocation(location, signal) {
  const normalizedLocation = normalizeLocationLabel(location);

  if (!normalizedLocation) {
    return null;
  }

  const searchParams = new URLSearchParams({
    q: `${normalizedLocation}, France`,
    format: "jsonv2",
    limit: "1",
    countrycodes: "fr",
  });

  try {
    const response = await fetch(`${GEOCODE_ENDPOINT}?${searchParams.toString()}`, {
      signal,
      headers: {
        "Accept-Language": "fr",
      },
    });

    if (!response.ok) {
      return null;
    }

    const results = await response.json();
    const firstMatch = results?.[0];

    if (!firstMatch?.lat || !firstMatch?.lon) {
      return null;
    }

    return {
      lat: Number(firstMatch.lat),
      lng: Number(firstMatch.lon),
      label: normalizedLocation,
    };
  } catch (error) {
    if (error?.name === "AbortError") {
      return null;
    }

    return null;
  }
}
