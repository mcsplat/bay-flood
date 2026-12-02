/**
 * One codebase, two sites. Each Vercel project sets NEXT_PUBLIC_REGION at build time:
 * unset or "bay" → bayflood.watch, "socal" → la.bayflood.watch. Everything that names a
 * place, draws a boundary, or picks a station or feed comes from here.
 */

export type RegionId = "bay" | "socal";

export interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface Region {
  id: RegionId;
  siteUrl: string;
  /** Wordmark's light first word: "Bay" Flood Watch, "SoCal" Flood Watch */
  brand: string;
  /** Short name on switch links: "Switch to SF Bay" */
  switchLabel: string;
  name: string;
  tagline: string;
  /** In a sentence: "No flood alerts for the Bay Area." */
  place: string;
  /** Short place for subtitles: "SF Bay Area" */
  placeShort: string;
  /** "Bay-wide" rain, "region-wide" rain */
  wide: string;
  /** Map labels for the tide layer and its summary stat */
  tideLayer: string;
  tidePanel: string;
  surgeStat: string;
  /** Who floods when rain lands on a high tide */
  tideDrains: string;
  center: [number, number];
  /** Initial zoom: phone, desktop */
  zoom: [number, number];
  bbox: { west: number; south: number; east: number; north: number };
  /** County names as Caltrans and Cal OES spell them (title case) */
  counties: string[];
  /** SAME/FIPS codes NWS uses to tag alerts by county */
  fips: string[];
  /** Caltrans districts for cameras and lane closures */
  caltransDistricts: number[];
  tideStations: Station[];
  rainPoints: Station[];
  /** 511 SF Bay carries CHP flood reports; Southern California has no equivalent open feed. */
  chp511: boolean;
  utilities: string;
}

const BAY: Region = {
  id: "bay",
  siteUrl: "https://bayflood.watch",
  brand: "Bay",
  switchLabel: "SF Bay",
  name: "Bay Flood Watch",
  tagline: "SF Bay Area · flood conditions",
  place: "the Bay Area",
  placeShort: "SF Bay Area",
  wide: "Bay-wide",
  tideLayer: "Bay tides",
  tidePanel: "Bay water levels",
  surgeStat: "Bay surge",
  tideDrains: "bayside drains back up and low spots flood more easily",
  center: [-122.25, 37.75],
  zoom: [7.8, 8.6],
  // Santa Rosa → Santa Cruz, Bodega → Brentwood
  bbox: { west: -123.3, south: 36.9, east: -121.4, north: 38.8 },
  counties: [
    "Alameda", "Contra Costa", "Marin", "Napa", "San Francisco",
    "San Mateo", "Santa Clara", "Santa Cruz", "Solano", "Sonoma",
  ],
  fips: ["006001", "006013", "006041", "006055", "006075", "006081", "006085", "006087", "006095", "006097"],
  caltransDistricts: [4, 5],
  tideStations: [
    { id: "9414290", name: "San Francisco", lat: 37.8063, lon: -122.4659 },
    { id: "9414863", name: "Richmond", lat: 37.9283, lon: -122.4 },
    { id: "9414750", name: "Alameda", lat: 37.772, lon: -122.3003 },
    { id: "9414523", name: "Redwood City", lat: 37.5068, lon: -122.2119 },
    { id: "9415144", name: "Port Chicago", lat: 38.056, lon: -122.0395 },
  ],
  // Spread across the microclimates: the hills get several times the valleys' rain.
  rainPoints: [
    { id: "santa-rosa", name: "Santa Rosa", lat: 38.4404, lon: -122.7141 },
    { id: "napa", name: "Napa", lat: 38.2975, lon: -122.2869 },
    { id: "marin", name: "Mill Valley", lat: 37.906, lon: -122.545 },
    { id: "sf", name: "San Francisco", lat: 37.7749, lon: -122.4194 },
    { id: "east-bay", name: "Walnut Creek", lat: 37.9101, lon: -122.0652 },
    { id: "peninsula", name: "Half Moon Bay", lat: 37.4636, lon: -122.4286 },
    { id: "south-bay", name: "San Jose", lat: 37.3382, lon: -121.8863 },
    { id: "santa-cruz-mtns", name: "Santa Cruz Mtns", lat: 37.05, lon: -122.05 },
  ],
  chp511: true,
  utilities: "PG&E and other utilities",
};

const SOCAL: Region = {
  id: "socal",
  siteUrl: "https://la.bayflood.watch",
  brand: "SoCal",
  switchLabel: "SoCal",
  name: "SoCal Flood Watch",
  tagline: "Southern California",
  place: "Southern California",
  placeShort: "Southern California",
  wide: "region-wide",
  tideLayer: "Coastal tides",
  tidePanel: "Coastal water levels",
  surgeStat: "Surge",
  tideDrains: "storm drains to the ocean back up and low coastal streets flood more easily",
  center: [-118.3, 33.9],
  zoom: [6.9, 7.3],
  // Santa Maria → the border, Point Conception → Palm Springs. Clips the open desert.
  bbox: { west: -120.7, south: 32.5, east: -116.0, north: 35.1 },
  counties: ["Santa Barbara", "Ventura", "Los Angeles", "Orange", "Riverside", "San Bernardino", "San Diego"],
  fips: ["006083", "006111", "006037", "006059", "006065", "006071", "006073"],
  caltransDistricts: [5, 7, 8, 11, 12],
  tideStations: [
    { id: "9411340", name: "Santa Barbara", lat: 34.4046, lon: -119.6925 },
    { id: "9410840", name: "Santa Monica", lat: 34.0083, lon: -118.5 },
    { id: "9410660", name: "Los Angeles", lat: 33.72, lon: -118.272 },
    { id: "9410230", name: "La Jolla", lat: 32.8669, lon: -117.2571 },
    { id: "9410170", name: "San Diego", lat: 32.7156, lon: -117.1767 },
  ],
  // Coast, valleys and the mountains (and burn scars) that send water down into them.
  rainPoints: [
    { id: "santa-barbara", name: "Santa Barbara", lat: 34.4208, lon: -119.6982 },
    { id: "ventura", name: "Ventura", lat: 34.2746, lon: -119.229 },
    { id: "santa-clarita", name: "Santa Clarita", lat: 34.3917, lon: -118.5426 },
    { id: "la", name: "Los Angeles", lat: 34.0522, lon: -118.2437 },
    { id: "san-gabriel-mtns", name: "San Gabriel Mtns", lat: 34.24, lon: -118.08 },
    { id: "long-beach", name: "Long Beach", lat: 33.7701, lon: -118.1937 },
    { id: "irvine", name: "Irvine", lat: 33.6846, lon: -117.8265 },
    { id: "riverside", name: "Riverside", lat: 33.9806, lon: -117.3755 },
    { id: "san-diego", name: "San Diego", lat: 32.7157, lon: -117.1611 },
  ],
  chp511: false,
  utilities: "SCE, LADWP, SDG&E and other utilities",
};

export const REGION: Region = process.env.NEXT_PUBLIC_REGION === "socal" ? SOCAL : BAY;

/** The other site, offered when someone is there (or wants to go there). */
export const SISTER: Region = REGION.id === "socal" ? BAY : SOCAL;

export const inRegion = (lon: number, lat: number, b = REGION.bbox) =>
  lon >= b.west && lon <= b.east && lat >= b.south && lat <= b.north;

/** Which site covers a spot, if either. */
export function regionAt(lon: number, lat: number): RegionId | null {
  for (const r of [BAY, SOCAL]) if (inRegion(lon, lat, r.bbox)) return r.id;
  return null;
}

/** ArcGIS envelope "west,south,east,north" */
export const REGION_ENVELOPE = `${REGION.bbox.west},${REGION.bbox.south},${REGION.bbox.east},${REGION.bbox.north}`;

/** Caltrans CWWP2 feed URL for a district: "https://cwwp2.dot.ca.gov/data/d7/lcs/lcsStatusD07.json" */
export const cwwpFeed = (district: number, kind: "cctv" | "lcs") =>
  `https://cwwp2.dot.ca.gov/data/d${district}/${kind}/${kind}StatusD${String(district).padStart(2, "0")}.json`;
