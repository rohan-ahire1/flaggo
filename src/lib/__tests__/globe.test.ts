import { describe, expect, it } from "vitest";
import { feature } from "topojson-client";
import world110m from "@flaggo/core/data/world-110m.json";
import { atlasShape, facing, fitScale, focusPoint, isFacing, wrapLongitude } from "../globe";

const features = (feature(
  world110m as never,
  (world110m as { objects: { countries: unknown } }).objects.countries as never
) as unknown as GeoJSON.FeatureCollection).features;

const byId = (id: string) => features.find((item) => String(item.id).padStart(3, "0") === id)!;

describe("atlasShape", () => {
  it("aims at the mainland of a country with far away parts", () => {
    const france = atlasShape("FR", byId("250"))!;
    expect(france.center[0]).toBeGreaterThan(-5);
    expect(france.center[0]).toBeLessThan(8);
    expect(france.center[1]).toBeGreaterThan(42);
  });

  it("gives big islands their own flag and drops the specks", () => {
    const indonesia = atlasShape("ID", byId("360"))!;
    const polygons = (indonesia.feature.geometry as GeoJSON.MultiPolygon).coordinates.length;
    expect(indonesia.parts.length).toBeGreaterThan(1);
    expect(indonesia.parts.length).toBeLessThan(polygons);
  });
});

describe("isFacing", () => {
  it("culls what is behind the globe and keeps what wraps over the edge", () => {
    expect(isFacing([0, 0], 0.01, facing([0, 0]))).toBe(true);
    expect(isFacing([180, 0], 0.01, facing([0, 0]))).toBe(false);
    expect(isFacing([95, 0], 0.2, facing([0, 0]))).toBe(true);
  });
});

describe("focus", () => {
  it("frames a small country closer than a huge one", () => {
    const russia = atlasShape("RU", byId("643"))!;
    const belgium = atlasShape("BE", byId("056"))!;
    expect(fitScale(belgium)).toBeGreaterThan(fitScale(russia));
  });

  it("falls back to a marker point and then to nothing", () => {
    expect(focusPoint("SG", undefined)).toEqual([expect.any(Number), expect.any(Number)]);
    expect(focusPoint("??", undefined)).toBeNull();
  });
});

describe("wrapLongitude", () => {
  it("keeps longitudes in range while spinning", () => {
    expect(wrapLongitude(190)).toBe(-170);
    expect(wrapLongitude(-190)).toBe(170);
    expect(wrapLongitude(20)).toBe(20);
  });
});
