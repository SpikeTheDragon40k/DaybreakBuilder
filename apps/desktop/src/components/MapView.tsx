import { useEffect, useRef, useState } from "react";
import { paintFog, rectFromDrag, type FogRect, type MapFog } from "../state/maps";

/**
 * An image with its fog of war drawn over it, fitted to the space it has.
 * With `onReveal`, dragging a rectangle reveals that area (the GM's view, where
 * the fog is see-through); without it the view is read-only (the players').
 */
export function MapView({ src, fog, fogOpacity, onReveal, alt }: { src: string; fog: MapFog; fogOpacity: number; onReveal?: (r: FogRect) => void; alt: string }) {
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [drag, setDrag] = useState<{ a: { x: number; y: number }; b: { x: number; y: number } } | null>(null);

  // Keep the canvas the same size as the image as it's laid out.
  useEffect(() => {
    const el = img.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [src]);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !size.w) return;
    c.width = size.w;
    c.height = size.h;
    paintFog(c, fog, fogOpacity);
    if (drag) {
      const r = rectFromDrag(drag.a, drag.b);
      const ctx = c.getContext("2d");
      if (r && ctx) {
        ctx.strokeStyle = "#ffd54a";
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x * c.width, r.y * c.height, r.w * c.width, r.h * c.height);
      }
    }
  }, [fog, fogOpacity, size, drag]);

  const point = (e: React.PointerEvent) => {
    const b = canvas.current!.getBoundingClientRect();
    return { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height };
  };

  return (
    <div className="map-stage">
      <img ref={img} src={src} alt={alt} draggable={false} onLoad={() => img.current && setSize({ w: img.current.clientWidth, h: img.current.clientHeight })} />
      <canvas
        ref={canvas}
        className={onReveal && fog.enabled ? "map-fog editable" : "map-fog"}
        onPointerDown={(e) => {
          if (!onReveal || !fog.enabled) return;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          const p = point(e);
          setDrag({ a: p, b: p });
        }}
        onPointerMove={(e) => drag && setDrag({ ...drag, b: point(e) })}
        onPointerUp={() => {
          const r = drag && rectFromDrag(drag.a, drag.b);
          setDrag(null);
          if (r) onReveal?.(r);
        }}
      />
    </div>
  );
}
