import { Snow, usePrefersReducedMotion } from "@/components/ui/snow-effect-hero-section";

// Bare snølaget fra SnowKenBurns, uten bakgrunnsbilder. Legges som et
// klikk-gjennomsiktig lag i en seksjon med position: relative.
// Respekterer «redusert bevegelse» (ingen snø da).
export default function SnowOverlay({
  count = 140,
  speed = 0.45,
  wind = 0.35,
  opacity = 0.75,
}: {
  count?: number;
  speed?: number;
  wind?: number;
  opacity?: number;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity, zIndex: 0 }}
    >
      <Snow count={count} speed={speed} wind={wind} parallax={false} reduced={reduced} />
    </div>
  );
}
