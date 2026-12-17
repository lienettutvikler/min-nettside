import * as React from "react";
import "./industry-showcase.css";
import { packages, kr } from "../data/pricing.js";

// Bransjeviser: velg bransje, og en miniatyr-nettside bytter stil, farger og innhold.
// Inspirert av «dock + byttbart ord»-mønsteret, men bygget uten tunge biblioteker:
// fargene glir via registrerte CSS-egenskaper (@property), resten er CSS-animasjoner.

type Industry = {
  id: string;
  label: string;
  word: string; // ordet i overskriften: «Nettsider for …»
  pkg: "start" | "bedrift" | "premium";
  icon: keyof typeof ICONS;
  site: {
    name: string;
    tagline: string;
    headline: string;
    cta: string;
    cards: [string, string, string];
    bg: string;
    fg: string;
    accent: string;
    surface: string;
    style: "bold" | "serif" | "soft";
  };
};

const ICONS = {
  hammer: "M15 12l-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9M17.64 15L22 10.64M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91",
  scissors: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12",
  coffee: "M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4ZM6 2v2M10 2v2M14 2v2",
  car: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM11 17h4",
  chart: "M3 3v18h18M7 16l4-4 4 4 5-6",
} as const;

const INDUSTRIES: Industry[] = [
  {
    id: "handverker", label: "Håndverker", word: "håndverkere", pkg: "bedrift", icon: "hammer",
    site: {
      name: "Hansen Bygg", tagline: "Bygg og rehabilitering", headline: "Fagfolk som holder det de lover.",
      cta: "Be om befaring", cards: ["Rehabilitering", "Tilbygg", "Bad og våtrom"],
      bg: "#0e1621", fg: "#e9eef5", accent: "#f2b705", surface: "#16212f", style: "bold",
    },
  },
  {
    id: "frisor", label: "Frisør", word: "frisører", pkg: "premium", icon: "scissors",
    site: {
      name: "Salong Lys", tagline: "Klipp, farge og styling", headline: "Ny frisyre, samme trygge hender.",
      cta: "Book time", cards: ["Dameklipp", "Herreklipp", "Farge"],
      bg: "#f5eee8", fg: "#2b1e19", accent: "#b4613f", surface: "#ece2d9", style: "serif",
    },
  },
  {
    id: "kafe", label: "Kafé", word: "kafeer", pkg: "bedrift", icon: "coffee",
    site: {
      name: "Kafé Brygga", tagline: "Lunsj og kaffe ved vannet", headline: "Dagens lunsj er klar klokka elleve.",
      cta: "Se menyen", cards: ["Meny", "Åpningstider", "Bestill bord"],
      bg: "#1c2a22", fg: "#f2e9da", accent: "#e3a857", surface: "#24352b", style: "serif",
    },
  },
  {
    id: "bilpleie", label: "Bilpleie", word: "bilpleiere", pkg: "premium", icon: "car",
    site: {
      name: "Glans Bilpleie", tagline: "Vask, polering og lakkbeskyttelse", headline: "Ren bil. Uten å løfte en finger.",
      cta: "Book vask", cards: ["Innvendig", "Polering", "Keramisk lakk"],
      bg: "#0a0b0d", fg: "#f4f6f8", accent: "#3b9cff", surface: "#14171c", style: "bold",
    },
  },
  {
    id: "regnskap", label: "Regnskap", word: "rådgivere", pkg: "bedrift", icon: "chart",
    site: {
      name: "Nord Regnskap", tagline: "Regnskap for små bedrifter", headline: "Mindre papir. Mer oversikt.",
      cta: "Book en prat", cards: ["Regnskap", "Lønn", "Årsoppgjør"],
      bg: "#f3f5f8", fg: "#0f1b2d", accent: "#1f6feb", surface: "#e6ebf2", style: "soft",
    },
  },
];

function Icon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const AUTOPLAY_MS = 5200;

export default function IndustryShowcase() {
  const [index, setIndex] = React.useState(0);
  const [auto, setAuto] = React.useState(true);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const tabsRef = React.useRef<(HTMLButtonElement | null)[]>([]);
  const dockRef = React.useRef<HTMLDivElement>(null);
  const baseId = React.useId();
  const active = INDUSTRIES[index];
  const pkg = packages.find((p) => p.id === active.pkg)!;

  // Bytter bransje automatisk til brukeren tar over. Stopper når seksjonen er ute av syne
  // og ved redusert bevegelse.
  React.useEffect(() => {
    if (!auto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = rootRef.current;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.3 });
    if (el) io.observe(el);
    const t = window.setInterval(() => {
      if (visible && !document.hidden) setIndex((i) => (i + 1) % INDUSTRIES.length);
    }, AUTOPLAY_MS);
    return () => { window.clearInterval(t); io.disconnect(); };
  }, [auto]);

  // Hold aktiv bransje synlig i dokken på smale skjermer, uten å rulle selve siden.
  React.useEffect(() => {
    const dock = dockRef.current, chip = tabsRef.current[index];
    if (!dock || !chip || dock.scrollWidth <= dock.clientWidth) return;
    const left = chip.offsetLeft - (dock.clientWidth - chip.offsetWidth) / 2;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dock.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  }, [index]);

  const choose = (i: number, focus = false) => {
    setAuto(false);
    setIndex(i);
    if (focus) tabsRef.current[i]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const n = INDUSTRIES.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); choose((index + 1) % n, true); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); choose((index - 1 + n) % n, true); }
    if (e.key === "Home") { e.preventDefault(); choose(0, true); }
    if (e.key === "End") { e.preventDefault(); choose(n - 1, true); }
  };

  const s = active.site;
  const vars = {
    "--m-bg": s.bg, "--m-fg": s.fg, "--m-accent": s.accent, "--m-surface": s.surface,
  } as React.CSSProperties;

  return (
    <div className="isc" ref={rootRef}>
      <h2 className="h2 isc-title" id={`${baseId}-t`}>
        Nettsider for{" "}
        <span className="isc-word-wrap">
          <span key={active.word} className="isc-word">{active.word}</span>
        </span>
        <span className="isc-dot">.</span>
      </h2>

      <div className="isc-frame">
        {/* Fanen som «henger» fra toppkanten, med konkave skuldre */}
        <div className="isc-notch" aria-hidden="true">
          <svg className="isc-wing" viewBox="0 0 16 16"><path d="M16 0C7.163 0 0 7.163 0 16H16V0Z" /></svg>
          <div className="isc-tab">
            <span className="isc-live" />
            Forhåndsvisning
          </div>
          <svg className="isc-wing" viewBox="0 0 16 16"><path d="M0 0C8.837 0 16 7.163 16 16H0V0Z" /></svg>
        </div>

        <div
          className="isc-stage"
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${index}`}
        >
          <p className="visually-hidden">
            Eksempel på nettside for {active.word}: {s.name}. {s.headline}
          </p>
          <div className={`mini mini--${s.style}`} style={vars} aria-hidden="true">
            <div className="mini-chrome">
              <span /><span /><span />
              <div className="mini-url">din-bedrift.no</div>
            </div>
            <div className="mini-page" key={active.id}>
              <div className="mini-nav">
                <strong>{s.name}</strong>
                <div className="mini-links"><i>Tjenester</i><i>Om oss</i><i>Kontakt</i></div>
                <b className="mini-pill">{s.cta}</b>
              </div>
              <div className="mini-hero">
                <div className="mini-copy">
                  <small>{s.tagline}</small>
                  <h3>{s.headline}</h3>
                  <div className="mini-actions"><b>{s.cta}</b><em>Ring oss</em></div>
                </div>
                <div className="mini-art">
                  <span className="mini-orb" />
                  <span className="mini-orb mini-orb--2" />
                  <Icon name={active.icon} className="mini-icon" />
                </div>
              </div>
              <div className="mini-cards">
                {s.cards.map((c, i) => (
                  <div className="mini-card" key={c} style={{ animationDelay: `${120 + i * 70}ms` }}>
                    <span className="mini-card-dot" />
                    <strong>{c}</strong>
                    <i /><i />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="isc-dock" ref={dockRef} role="tablist" aria-label="Velg bransje" onKeyDown={onKey}>
          {INDUSTRIES.map((ind, i) => {
            const on = i === index;
            return (
              <button
                key={ind.id}
                ref={(el) => { tabsRef.current[i] = el; }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${baseId}-panel`}
                tabIndex={on ? 0 : -1}
                className={`isc-chip${on ? " is-on" : ""}`}
                onClick={() => choose(i)}
              >
                <Icon name={ind.icon} className="isc-chip-icon" />
                <span>{ind.label}</span>
                {on && auto && <span className="isc-progress" style={{ animationDuration: `${AUTOPLAY_MS}ms` }} key={`p-${index}`} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="isc-foot">
        <p className="isc-pkg">
          Passer ofte: <strong>{pkg.name}</strong> <span className="muted">fra {kr(pkg.price)} eks. mva</span>
        </p>
        <a className="link-arrow" href={`/start?pakke=${pkg.id}`}>
          Start med {pkg.name}
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
        </a>
      </div>
      <p className="isc-note xs muted">Eksemplene viser stil og oppbygning. Bedriftsnavnene er oppdiktet.</p>
    </div>
  );
}
