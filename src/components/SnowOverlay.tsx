import * as React from "react";
import { Snow, usePrefersReducedMotion } from "@/components/ui/snow-effect-hero-section";

// Bare snølaget fra SnowKenBurns, uten bakgrunnsbilder, med originalens
// innstillinger (tett, myk 3D-snø som følger musen).
//
// Laget slipper klikk gjennom (pointer-events: none), så knapper under virker.
// For at 3D-parallaksen likevel skal få musebevegelser, videresendes
// pointermove fra seksjonen rundt til laget.
// Respekterer «redusert bevegelse» (ingen snø da).
export default function SnowOverlay({
  count = 400,
  speed = 0.6,
  wind = 0,
  parallax = true,
  opacity = 1,
}: {
  count?: number;
  speed?: number;
  wind?: number;
  parallax?: boolean;
  opacity?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const layerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const layer = layerRef.current;
    const section = layer?.closest("section");
    if (!layer || !section || !parallax || reduced) return;
    const forward = (e: PointerEvent) => {
      layer.dispatchEvent(
        new PointerEvent("pointermove", { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType })
      );
    };
    section.addEventListener("pointermove", forward, { passive: true });
    return () => section.removeEventListener("pointermove", forward);
  }, [parallax, reduced]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity, zIndex: 0 }}
    >
      <Snow count={count} speed={speed} wind={wind} parallax={parallax} reduced={reduced} />
    </div>
  );
}
