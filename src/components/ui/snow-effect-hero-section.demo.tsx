import { SnowKenBurns } from "@/components/ui/snow-effect-hero-section";

// Demo fra komponentens opphav. Brukes ikke på nettsiden; der brukes bare
// snølaget via src/components/SnowOverlay.tsx.
const images = [
  "https://cdn.21st.dev/assets/mirror/45/45a694b47de5e7d4ff3d8f8ce140c9414b5ac1c3646a102f1421523140113400.jpg",
  "https://cdn.21st.dev/assets/mirror/6a/6a5981522b74b6541aac43732b7644a4669004aefd0990d7241531547cb44a1e.jpg",
  "https://cdn.21st.dev/assets/mirror/36/36e92b290c75b805c0d154e584f0e00ede7d695bb5e7b6dd50b9e983a8675960.jpg",
];

export default function Demo() {
  return (
    <SnowKenBurns images={images}>
      <p className="text-sm uppercase tracking-[0.4em] text-white/80">
        Something new is coming
      </p>
      <h1 className="mt-4 text-5xl font-semibold tracking-tight md:text-8xl">
        Winter Drop
      </h1>
    </SnowKenBurns>
  );
}
