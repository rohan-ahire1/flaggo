import { geoArea, geoCentroid, geoDistance, geoOrthographic, geoPath } from "d3-geo";
import { ATLAS_POINTS } from "@flaggo/core/data/atlasPoints";

export type LngLat = [number, number];

/** One landmass of a country, with what's needed to skip it when it faces away. */
export type AtlasPart = {
  polygon: GeoJSON.Polygon;
  area: number;
  center: LngLat;
  /** Angular radius in radians around `center`. */
  radius: number;
};

export type AtlasShape = {
  code: string;
  feature: GeoJSON.Feature;
  /** Landmasses big enough to carry their own flag, largest first. */
  parts: AtlasPart[];
  center: LngLat;
  radius: number;
};

// Painting every speck of Indonesia would cost a clip per island for nothing.
const MIN_PART_SHARE = 0.05;
const MIN_SCALE = 0.49;
const MAX_SCALE = 3;
const POINT_SCALE = 2.4;
const FIT_SHARE = 0.42;

function polygonsOf(geometry: GeoJSON.Geometry): GeoJSON.Polygon[] {
  if (geometry.type === "Polygon") return [geometry];
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.map((coordinates) => ({ type: "Polygon", coordinates }));
  }
  return [];
}

function toPart(polygon: GeoJSON.Polygon): AtlasPart {
  const center = geoCentroid(polygon) as LngLat;
  const radius = polygon.coordinates[0].reduce((widest, point) => Math.max(widest, geoDistance(center, point as LngLat)), 0);
  return { polygon, area: geoArea(polygon), center, radius };
}

export function atlasShape(code: string, feature: GeoJSON.Feature): AtlasShape | null {
  const parts = polygonsOf(feature.geometry).map(toPart).sort((a, b) => b.area - a.area);
  const [largest] = parts;
  if (!largest) return null;
  const center = largest.center;
  const radius = parts.reduce(
    (widest, part) => Math.max(widest, geoDistance(center, part.center) + part.radius),
    largest.radius
  );
  return {
    code,
    feature,
    parts: parts.filter((part) => part.area >= largest.area * MIN_PART_SHARE),
    center,
    radius
  };
}

/** The d3 rotation that puts a point in the middle of the globe. */
export function facing([lng, lat]: LngLat): LngLat {
  return [-lng, -lat];
}

export function isFacing(center: LngLat, radius: number, rotate: LngLat) {
  return geoDistance(center, [-rotate[0], -rotate[1]]) - radius < Math.PI / 2;
}

export function wrapLongitude(lng: number) {
  return ((lng + 540) % 360) - 180;
}

/** Where to aim for a code: its largest landmass, or its marker if it has no shape on the map. */
export function focusPoint(code: string, shape: AtlasShape | undefined): LngLat | null {
  if (shape) return shape.center;
  const point = ATLAS_POINTS[code];
  return point ? [point[0], point[1]] : null;
}

/** Projection scale that frames a country, as a multiple of the canvas size. */
export function fitScale(shape: AtlasShape | undefined) {
  if (!shape) return POINT_SCALE;
  const projection = geoOrthographic().scale(1).translate([0, 0]).rotate(facing(shape.center)).clipAngle(90);
  const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(shape.parts[0].polygon);
  const extent = Math.max(x1 - x0, y1 - y0);
  if (!(extent > 0)) return MAX_SCALE;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, FIT_SHARE / extent));
}
