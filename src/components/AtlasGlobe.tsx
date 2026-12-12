import { useCallback, useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world110m from "@flaggo/core/data/world-110m.json";
import { ATLAS_POINTS } from "@flaggo/core/data/atlasPoints";
import type { Country } from "@flaggo/core/types/country";
import type { AtlasCountryState } from "@flaggo/core/utils/atlas";
import { buildCcn3Index, geoIdToCountry } from "@flaggo/core/utils/geo";
import { atlasShape, facing, fitScale, focusPoint, isFacing, wrapLongitude, type AtlasShape, type LngLat } from "../lib/globe";
import { THEMES, type GlobeColors } from "../theme/palettes";
import { useTheme } from "../theme/ThemeProvider";

const WORLD = feature(
  world110m as never,
  (world110m as { objects: { countries: unknown } }).objects.countries as never
) as unknown as GeoJSON.FeatureCollection;
const SPHERE = { type: "Sphere" } as const;
const GRATICULE = geoGraticule10();

const HOME_ROTATION: LngLat = [-18, -22];
const HOME_SCALE = 0.489;
const FLAG_WIDTH = 240;
const FOCUS_FLAG_WIDTH = 1024;
const FLAG_RETRY_MS = 60_000;
const REVEAL_DELAY_MS = 250;
const REVEAL_MS = 700;
const SLOW_FRAME_MS = 32;
const KEY_SPIN = 15;
const MAX_PIXEL_RATIO = 2;

// Flags are rasterized once: SVG images are repainted from scratch on every
// drawImage, far too slow to redraw 200 of them while the globe spins.
const flags = new Map<string, HTMLCanvasElement>();
const pending = new Set<string>();
const retryAt = new Map<string, number>();
const flagListeners = new Set<() => void>();

function flagCanvas(country: Country, width: number) {
  const key = `${country.code}@${width}`;
  const ready = flags.get(key);
  if (ready || pending.has(key) || (retryAt.get(key) ?? 0) > Date.now()) return ready;
  pending.add(key);
  const image = new Image();
  image.decoding = "async";
  image.onload = () => {
    pending.delete(key);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round((width * (image.naturalHeight || 2)) / (image.naturalWidth || 3));
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    flags.set(key, canvas);
    flagListeners.forEach((listener) => listener());
  };
  image.onerror = () => {
    // Not cached and offline: the country stays a flat colour until a later try works.
    pending.delete(key);
    retryAt.set(key, Date.now() + FLAG_RETRY_MS);
  };
  image.src = country.flagUrl;
  return undefined;
}

function hatchTile(colors: GlobeColors, size: number) {
  const tile = document.createElement("canvas");
  const side = Math.max(6, Math.round(size * 0.0141));
  tile.width = side;
  tile.height = side;
  const draw = tile.getContext("2d");
  if (!draw) return tile;
  draw.fillStyle = colors.land;
  draw.fillRect(0, 0, side, side);
  draw.strokeStyle = colors.hatch;
  draw.lineWidth = Math.max(1, side * 0.24);
  // Three strokes so the stripes meet across tile edges.
  [-side, 0, side].forEach((offset) => {
    draw.beginPath();
    draw.moveTo(offset, side);
    draw.lineTo(offset + side, 0);
    draw.stroke();
  });
  return tile;
}

let hatchCache: { key: string; tile: HTMLCanvasElement } | null = null;

function hatchPattern(ctx: CanvasRenderingContext2D, colors: GlobeColors, size: number) {
  const key = `${colors.land}${colors.hatch}${size}`;
  if (hatchCache?.key !== key) hatchCache = { key, tile: hatchTile(colors, size) };
  return ctx.createPattern(hatchCache.tile, "repeat") ?? colors.hatch;
}

function drawCover(ctx: CanvasRenderingContext2D, flag: HTMLCanvasElement, x: number, y: number, width: number, height: number) {
  const scale = Math.max(width / flag.width, height / flag.height);
  const w = flag.width * scale;
  const h = flag.height * scale;
  ctx.drawImage(flag, x + (width - w) / 2, y + (height - h) / 2, w, h);
}

type Scene = {
  shapes: Map<string, AtlasShape>;
  byCode: Map<string, Country>;
  states: Map<string, AtlasCountryState>;
  colors: GlobeColors;
  focus?: string;
};

type View = { size: number; rotate: LngLat; scale: number; reveal: number };

function draw(ctx: CanvasRenderingContext2D, scene: Scene, view: View) {
  const { size, rotate, reveal } = view;
  const { colors, shapes, states, byCode, focus } = scene;
  const line = size / 900;
  const projection = geoOrthographic()
    .scale(view.scale * size)
    .translate([size / 2, size / 2])
    .rotate(rotate)
    .clipAngle(90)
    .precision(0.5);
  const path = geoPath(projection, ctx);
  const viewCenter: LngLat = [-rotate[0], -rotate[1]];

  function flagFor(code: string) {
    const country = byCode.get(code);
    if (!country) return undefined;
    if (code === focus) return flagCanvas(country, FOCUS_FLAG_WIDTH) ?? flagCanvas(country, FLAG_WIDTH);
    return flagCanvas(country, FLAG_WIDTH);
  }

  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  path(SPHERE);
  ctx.fillStyle = colors.sea;
  ctx.fill();
  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = colors.seaLine;
  ctx.lineWidth = Math.max(0.5, line);
  ctx.stroke();
  ctx.beginPath();
  path(WORLD);
  ctx.fillStyle = colors.land;
  ctx.fill();

  const painted: AtlasShape[] = [];
  const hatch = hatchPattern(ctx, colors, size);
  ctx.beginPath();
  states.forEach((state, code) => {
    const shape = shapes.get(code);
    if (!shape || !isFacing(shape.center, shape.radius, rotate)) return;
    if (state === "painted") painted.push(shape);
    else path(shape.feature);
  });
  ctx.fillStyle = hatch;
  ctx.fill();

  painted.forEach((shape) => {
    const flag = flagFor(shape.code);
    const revealing = shape.code === focus && reveal < 1;
    ctx.save();
    if (revealing) {
      const center = projection(shape.center);
      if (center) {
        ctx.beginPath();
        ctx.arc(center[0], center[1], reveal * size * 1.5, 0, Math.PI * 2);
        ctx.clip();
      }
    }
    ctx.beginPath();
    path(shape.feature);
    ctx.fillStyle = colors.paint;
    ctx.fill();
    if (flag) {
      shape.parts.forEach((part) => {
        if (!isFacing(part.center, part.radius, rotate)) return;
        const [[x0, y0], [x1, y1]] = path.bounds(part.polygon);
        if (!(x1 > x0 && y1 > y0) || x1 < 0 || y1 < 0 || x0 > size || y0 > size) return;
        ctx.save();
        ctx.beginPath();
        path(part.polygon);
        ctx.clip();
        drawCover(ctx, flag, x0, y0, x1 - x0, y1 - y0);
        ctx.restore();
      });
    }
    ctx.restore();
  });

  ctx.beginPath();
  path(WORLD);
  ctx.strokeStyle = colors.border;
  ctx.lineWidth = Math.max(0.5, 1.3 * line);
  ctx.stroke();

  states.forEach((state, code) => {
    if (shapes.has(code)) return;
    const point = ATLAS_POINTS[code];
    if (!point || geoDistance(point as unknown as LngLat, viewCenter) > Math.PI / 2 - 0.03) return;
    const position = projection(point as unknown as LngLat);
    if (!position) return;
    const radius = (code === focus ? 2.4 : 1) * Math.max(size * 0.016, 7);
    const [x, y] = position;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius * (code === focus ? reveal : 1), 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = state === "painted" ? colors.paint : hatch;
    ctx.fill();
    const flag = state === "painted" ? flagFor(code) : undefined;
    if (flag) drawCover(ctx, flag, x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = code === focus ? colors.focus : colors.border;
    ctx.lineWidth = Math.max(1, 2 * line);
    ctx.stroke();
  });

  const focusShape = focus ? shapes.get(focus) : undefined;
  if (focusShape) {
    ctx.beginPath();
    path(focusShape.feature);
    ctx.strokeStyle = colors.focus;
    ctx.lineWidth = Math.max(1.5, 5 * line);
    ctx.stroke();
  }

  ctx.beginPath();
  path(SPHERE);
  ctx.strokeStyle = colors.rim;
  ctx.lineWidth = Math.max(1, 3 * line);
  ctx.stroke();
}

export default function AtlasGlobe({
  countries,
  states,
  focus,
  interactive = false,
  label,
  className = ""
}: {
  countries: Country[];
  states: Map<string, AtlasCountryState>;
  /** Zoom in on this country and paint it in. */
  focus?: string;
  interactive?: boolean;
  label: string;
  className?: string;
}) {
  const { theme } = useTheme();
  const shapes = useMemo(() => {
    const index = buildCcn3Index(countries);
    const result = new Map<string, AtlasShape>();
    WORLD.features.forEach((item) => {
      const country = geoIdToCountry(item.id as string | number | undefined, index);
      const shape = country && atlasShape(country.code, item);
      if (shape) result.set(shape.code, shape);
    });
    return result;
  }, [countries]);
  const byCode = useMemo(() => new Map(countries.map((country) => [country.code, country])), [countries]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<Scene>({ shapes, byCode, states, colors: THEMES[theme].globe, focus });
  sceneRef.current = { shapes, byCode, states, colors: THEMES[theme].globe, focus };
  const sizeRef = useRef(0);
  const pixelRatioRef = useRef(1);
  const lngRef = useRef(HOME_ROTATION[0]);
  const revealRef = useRef(1);
  const dragRef = useRef<{ x: number; lng: number } | null>(null);
  const frameRef = useRef(0);

  const target = focus ? focusPoint(focus, shapes.get(focus)) : null;

  function paint() {
    frameRef.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const cssSize = sizeRef.current;
    if (!canvas || !ctx || !cssSize) return;
    const size = Math.round(cssSize * pixelRatioRef.current);
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    const started = performance.now();
    draw(ctx, sceneRef.current, {
      size,
      rotate: target ? facing(target) : [lngRef.current, HOME_ROTATION[1]],
      scale: target ? fitScale(shapes.get(focus ?? "")) : HOME_SCALE,
      reveal: revealRef.current
    });
    // Slow phone: spin at 1x, then redraw sharp when the finger lifts.
    if (dragRef.current && performance.now() - started > SLOW_FRAME_MS) pixelRatioRef.current = 1;
  }

  const paintRef = useRef(paint);
  paintRef.current = paint;
  const schedule = useCallback(() => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(() => paintRef.current());
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => {
      sizeRef.current = canvas.clientWidth;
      pixelRatioRef.current = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      schedule();
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(canvas);
    flagListeners.add(schedule);
    return () => {
      observer?.disconnect();
      flagListeners.delete(schedule);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [schedule]);

  useEffect(schedule, [schedule, theme, states, shapes]);

  useEffect(() => {
    if (!focus) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      revealRef.current = 1;
      schedule();
      return;
    }
    revealRef.current = 0;
    const started = performance.now();
    let frame = requestAnimationFrame(function step(time) {
      const t = Math.min(1, Math.max(0, time - started - REVEAL_DELAY_MS) / REVEAL_MS);
      revealRef.current = t * t * (3 - 2 * t);
      paintRef.current();
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [focus, schedule]);

  function spinTo(lng: number) {
    lngRef.current = wrapLongitude(lng);
    schedule();
  }

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!interactive) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { x: event.clientX, lng: lngRef.current };
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const radius = sizeRef.current * HOME_SCALE;
    spinTo(drag.lng + ((event.clientX - drag.x) / radius) * (180 / Math.PI));
  }

  function onPointerEnd() {
    if (!dragRef.current) return;
    dragRef.current = null;
    pixelRatioRef.current = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    schedule();
  }

  function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    spinTo(lngRef.current + (event.key === "ArrowLeft" ? KEY_SPIN : -KEY_SPIN));
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={interactive ? `${label} Use the left and right arrow keys to spin it.` : label}
      tabIndex={interactive ? 0 : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={interactive ? onKeyDown : undefined}
      style={{ touchAction: interactive ? "pan-y" : undefined }}
      className={`block aspect-square w-full rounded-full ${interactive ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
    />
  );
}
