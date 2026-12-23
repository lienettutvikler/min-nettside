# Endringer: oppgradering av lienettutvikler.no (desember 2026)

All jobb ligger på branchen **`oppgradering-2026`**, ett commit per fase. `main`, som Vercel publiserer fra, er ikke endret.

## Før du publiserer: dette må du gjøre

### 1. Fyll inn plassholdere

| Hva | Hvor | Merknad |
|---|---|---|
| **Org.nr** | `src/data/site.ts` → `orgnr` | Vises i footer og personvernerklæringen. Står nå som `[ORG.NR – fylles inn]`. |
| **Resultater fra prosjektene** | `src/data/cases.ts` → `result` | Står som `[RESULTAT – fylles inn]` (vises i gull på case-sidene). Bruk bare ekte tall eller sitater. |
| **Live-lenke til Clean Carz** | `src/data/cases.ts` → `live: null` | `cleancarz.netlify.app` er nede («Site not found»). Lenken er skjult til du legger inn ny adresse. Skjermbildene er tatt fra den lokale kildekoden. |
| **Kundeuttalelser** | `src/data/site.ts` → `testimonials` | Seksjonen er ferdig bygget, men vises først når listen har ekte uttalelser: `{ quote: '…', name: '…', role: 'Daglig leder, Firma AS' }`. |

### 2. E-post (Resend + DNS)

Følg **`EPOST-OPPSETT.md`** steg for steg. Kort fortalt:

1. Opprett konto på resend.com og legg til domenet (region EU).
2. Legg inn tre DNS-poster hos Domeneshop (`resend._domainkey`, `send` MX og TXT) og en DMARC-post. **MX for rotdomenet endres ikke**, så Zoho fungerer som før.
3. Legg `RESEND_API_KEY` inn i Vercel og redeploy.
4. Send en test fra både `/kontakt` og `/start`.

Til du har gjort dette, viser skjemaene en feilmelding med telefonnummeret ditt i stedet for å miste henvendelser i det stille.

### 3. Vercel-innstillinger

| Innstilling | Verdi |
|---|---|
| Framework Preset | **Astro** (settes automatisk fra `vercel.json`) |
| Build Command | `astro build` |
| Output Directory | `dist` |
| Node.js-versjon | 20.x eller nyere |
| Environment Variables | `RESEND_API_KEY` (påkrevd), `MAIL_FROM` og `MAIL_TO` (valgfrie) |
| **Analytics** | Slå på **Web Analytics** under fanen *Analytics* i prosjektet. Skriptet lastes bare når siden bygges på Vercel. |
| Domener | `lienettutvikler.no` og `www.lienettutvikler.no` (la den ene videresende til den andre, slik som i dag) |

### 4. Publisering

1. Push branchen: `git push -u origin oppgradering-2026`.
2. Vercel lager en forhåndsvisning (`…vercel.app`). Se gjennom den. Skjemaene fungerer også der når `RESEND_API_KEY` er satt for *Preview*.
3. Når alt ser riktig ut: merge til `main`, så går det live.

### 5. Valgfritt: rydd git-historikken

De gamle filene (skjermbilder med lokale Windows-stier og andre selskapers navn, AI-genererte bilder) er fjernet fra repoet. De finnes likevel i **git-historikken på GitHub** (`lienettutvikler/min-nettside`). Hvis repoet er offentlig og du vil fjerne sporene helt, må historikken skrives om, for eksempel med `git filter-repo`, og force-pushes. Det er en destruktiv operasjon, så jeg har **ikke** gjort det. Si fra hvis du vil ha hjelp. Det enkleste alternativet er å gjøre repoet privat.

---

## Hva er gjort

### Teknisk grunnmur

- **Astro** (statisk HTML, nesten null JavaScript) i stedet for én stor `index.html` på 5 000 linjer. Felles header og footer, rene URL-er uten `.html` (`cleanUrls` i `vercel.json`), sikkerhetsheadere og lang cache for fonter og bilder.
- Bilder optimaliseres automatisk til **AVIF/WebP** med riktige `width`/`height` og lazy loading under folden.
- Fontene er **self-hostet** (woff2, `font-display: swap`, preload):
  - **Archivo** (variabel, vekt 700, bredde 112 %) til overskrifter og priser. Den er valgt fordi den er bred og tung som «LIE» i logoen, så logo og overskrifter blir én familie. Testet mot Instrument Serif, Bricolage Grotesque, Space Grotesk og Inter Tight.
  - Archivo-filen er slanket fra 90 til 28 KB: bredden er låst til 112 %, vekten er begrenset til 500–800, og bare latinske tegn med æøå er med. Lisens: SIL OFL (`public/fonts/archivo-OFL.txt`).
  - **Geist** til brødtekst.
  - Etiketter over overskrifter: store bokstaver, 0,14em sperring og en rød firkant som tar opp de firkantede punktene i logoen.
- Rødfargen er hentet fra logoen: **#F02A24** på mørk bakgrunn (4,7:1), **#C81818** på lyse paneler. Rødt brukes som signal: hovedoverskrift, logo, hover og «Mest valgt».
- **Web3Forms er fjernet.** Fangst-skriptet ble fjernet her, men lagt inn igjen 23. desember 2026. Cookie-banneret er også fjernet, fordi siden ikke setter noen cookies.

### Designsystem

- Mørk, varm palett (`--bg #0B0B0C`, `--text #F4F1EA`, `--accent #C9A86A`) som CSS-variabler i `src/styles/global.css`. Gamle farger (#C0392B, #1A1A2E) er fjernet overalt.
- Kontrast: `--muted` gir 7,4:1 og `--accent` gir 8,9:1 mot bakgrunnen (WCAG AA krever 4,5:1).
- Logoen er din egen (`src/assets/brand/logo-original.png`). `npm run brand` lager en mørk versjon (svart blir hvitt, rødt beholdes) til header og bunntekst, en lys versjon med originalfarger, favicon, app-ikoner, e-postlogo og logoen i OG-bildene. Logoen lenker alltid til `/`.
- Logoen er et bilde (PNG). Har du en vektorversjon (SVG/AI/PDF), blir den skarpere: legg den inn, så bytter vi.
- Alle emojier er byttet med tynne linje-ikoner (Lucide, stroke 1,5).
- Rolige inn-animasjoner (600 ms, `cubic-bezier(.2,.7,.2,1)`) som slås av ved `prefers-reduced-motion`.

### Sider

| Side | Innhold |
|---|---|
| `/` | Hero med portrett og tillitspunkter, utvalgt arbeid i laptop-/mobilrammer, hvorfor, tjenester, prosess (4 steg), pakketeaser, FAQ (8 spørsmål), avsluttende CTA. Kundeuttalelser er klargjort, men skjult. |
| `/tjenester` | Ny nettside, redesign, oppgradering, lokal SEO og Google-bedriftsprofil, drift. Hver med *hva*, *passer for*, *inkludert* og *pris*. |
| `/priser` | Tre pakker eks. mva, sammenligningstabell, tillegg, drift (290 og 590 kr/mnd), hva som *ikke* er inkludert, og FAQ om betaling (50/50). |
| `/arbeid` + `/arbeid/clean-carz` + `/arbeid/handverker` | Utfordring → løsning → resultat, skjermbilder og «neste prosjekt». |
| `/om` | Personlig tekst, portrett og verdier (ærlighet, håndverk, levering). |
| `/kontakt` | Telefon, e-post, sted, svartid og et kort skjema med samtykke. |
| `/start` | Konfigurator i 4 steg (se under). |
| `/takk` | Takkeside med navn, estimat og «hva skjer nå». |
| `/personvern` | Personvernerklæring etter GDPR. |
| `/404` | Egen feilside i samme stil. |

Gamle adresser videresendes: `/om-meg` og `/om-oss` → `/om`, `/bygg-din-side` og `/konfigurator` → `/start`.

### Konfigurator (`/start`)

- 4 steg: Pakke → Tillegg → Om bedriften → Kontakt og oppsummering.
- Fremdriftsindikator og løpende «Estimert pris fra X kr eks. mva» i en sticky boks (bunnlinje på mobil).
- Antallsvelger for ekstra sider og tekstforfatting. Tillegg som er inkludert i Premium (logo, booking, tospråklig) markeres automatisk og koster ingenting ekstra.
- Valgfri drift vises som månedlig tillegg ved siden av engangsprisen.
- Validering per steg, samtykke, honeypot og ingen betaling.
- Lenker som `/start?pakke=premium` forhåndsvelger pakke (brukes av knappene på prissiden).

### E-postsystem

- `api/inquiry.js` (Vercel-funksjon) sender via **Resend** fra `post@lienettutvikler.no`:
  1. til `emilian@lienettutvikler.no` med alt innhold, pakke, tillegg og estimert pris, og reply-to satt til kunden
  2. bekreftelse til kunden med en stilren HTML-mal og en ren tekstversjon
- Serveren regner ut prisen selv fra `src/data/pricing.js`, samme fil som nettsiden bruker, så prisene kan aldri sprike.
- Spamvern: honeypot, rate limiting (5 per 10 min per IP), origin-sjekk og størrelsesgrense.
- Hvis e-posten til deg feiler, ser kunden en tydelig feilmelding med telefonnummeret. Feiler bare bekreftelsen, regnes henvendelsen likevel som levert.

### SEO

- Unik `<title>` og meta description per side, kanoniske URL-er og Open Graph-/Twitter-bilder (1200×630, `npm run og`).
- JSON-LD: `ProfessionalService` på alle sider, `FAQPage` på forside og priser, `OfferCatalog`/`Service` for pakkene, `ItemList` for tjenester, `ContactPage` og `Person`.
- `sitemap-index.xml` og `robots.txt`.
- Søkeordene «nettside for bedrift», «lage nettside pris», «webdesign Vestfold», «nettside håndverker» og «redesign nettside» er jobbet inn naturlig.
- Påstander uten kilde (som «over 70 % er på mobil») er fjernet.

### Tekst

- Navnet er alltid «Emilian Lie». Siden bruker «du», og «hjelper deg å …» har fått med «å».
- Én svartid overalt: «Svar innen 24 timer på hverdager».
- Kontaktinfo: 921 35 516 og emilian@lienettutvikler.no (Gmail-adressen er fjernet). Sted: Hof, Vestfold, med kunder i hele Norge.
- Ingen gamle priser er igjen. Dette sjekkes automatisk av `npm run check`.

### Personvern i filer

- Alle bildefiler har fått nye, rene navn (`clean-carz-forside.png` osv.). Skjermbildene er tatt på nytt, så filnavn med lokale stier, «Idazza Kozul AS» og AI-filnavn er borte fra prosjektet.
- De gamle filene er flyttet til mappen `Lie Nettutvikler - gammelt materiale` ved siden av prosjektet, ikke slettet.
- Det gamle, ucommitede utkastet av `index.html` (med telefonnummeret 948 33 934) ligger trygt i `git stash` (`git stash list`).

---

## Valg jeg har tatt (endre gjerne)

| Valg | Begrunnelse |
|---|---|
| **Astro** i stedet for ren HTML | Felles komponenter, automatisk bildeoptimalisering og best mulig Lighthouse-score. Fortsatt på Vercel. |
| **Resend** for e-post | Bedre leveringsevne og logg enn SMTP, og rører ikke Zoho. |
| **Vercel Web Analytics** | Cookiefri, så det trengs ikke cookie-banner. |
| Knapper med **radius 999 px** overalt, kort med 14 px | Konsekvent pilleform på alt som kan trykkes. |
| Portrett i hero på desktop (skjult på mobil) | Underbygger «du snakker direkte med meg» og fyller den tomme høyresiden. |
| E-postmalen har mørk header og lys innholdsflate | Lys bakgrunn leses best i alle e-postklienter, også de som tvinger mørk modus. |
| Håndverker-caset er merket **«Konseptprosjekt»** | Siden heter «[Firmanavn AS]», så det er ærligst å ikke presentere det som en ekte kunde. Endre `place` i `src/data/cases.ts` hvis det har blitt en kunde. |
| Personvern: henvendelser slettes etter **12 måneder** | Vanlig og forsvarlig praksis. Juster i `src/pages/personvern.astro` om du vil ha en annen frist. |
| Ny pakke-/tilleggsliste | Gamle tillegg (GDPR-banner, SEO-pakke, Google Maps og animasjoner som tillegg, stockbilder) er erstattet av den nye listen, siden mye nå er inkludert i pakkene. |

## Nyttige kommandoer

```bash
npm install            # første gang
npm run dev            # utviklingsserver på http://localhost:4321
npm run build          # bygg til dist/
npm run check          # kvalitetssjekk: H1, metadata, døde lenker, gamle priser, spor
npm run test:api       # tester e-postfunksjonen uten å sende
npm run serve:local    # hele siden + API lokalt på :4322 (bruk EMAIL_DRY_RUN=1)
npm run og             # lag OG-bilder på nytt etter tekstendringer
npm run brand          # lag logo og favicons på nytt
```

Endre priser? Bare i `src/data/pricing.js`. Endre kontaktinfo eller FAQ? Bare i `src/data/site.ts`.

## Kvalitetssjekk

Se seksjonen **Testresultater** nederst.

## Testresultater (15. desember 2026)

### Lighthouse 12

Målt lokalt mot produksjonsbygget med Brotli-komprimering, slik Vercel leverer det. Tallene er Performance / Accessibility / Best Practices / SEO.

| Side | Mobil | Desktop | LCP mobil | CLS |
|---|---|---|---|---|
| Forside | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,7 s | 0 |
| Tjenester | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,5 s | 0 |
| Priser | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,5 s | 0 |
| Arbeid | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,7 s | 0 |
| Case: Clean Carz | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,7 s | 0 |
| Om | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,7 s | 0 |
| Kontakt | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,5 s | 0 |
| Start (konfigurator) | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,5 s | 0 |
| Personvern | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1,5 s | 0 |

LCP på desktop er 0,4–0,5 s. Etter publisering bør du kjøre PageSpeed Insights mot den ekte adressen for å bekrefte tallene.

### Andre sjekker

- **Responsivt:** alle 12 sider er tatt skjermbilde av og sett gjennom på 375, 768, 1280 og 1920 px. Ingen horisontal scrolling og ingen konsollfeil.
- **Tastatur:** «Hopp til innhold» vises ved første Tab. Mobilmenyen fanger fokus, lukkes med Esc og sender fokus tilbake til menyknappen. FAQ åpnes med Enter, og pakkene i konfiguratoren kan velges med piltastene. Fokusringen er synlig overalt.
- **`npm run check`:** 12 sider og 61 filer uten funn. Det betyr én H1 per side, unike titler og beskrivelser, canonical, alt-tekster, ingen døde lenker, gyldig JSON-LD, ingen gamle priser, ingen «Emilius», ingen Gmail-adresse, ingen lokale stier eller andre selskapers navn og ingen lorem ipsum.
- **`npm run test:api`:** 11/11 OK. Testene dekker sending, validering, egen prisutregning, honeypot, 405, origin-sjekk, rate limiting og manglende API-nøkkel.
- **Ende-til-ende:** kontaktskjema og konfigurator er fylt ut i en ekte nettleser. Begge sender til `/takk`, og serveren lager to e-poster hver, med riktig mottaker og reply-to.

### Ikke testet ennå: ekte e-postlevering

Jeg har ikke tilgang til en Resend-konto. Derfor er e-postene testet i tørrkjøring, der innhold, mottakere og maler er kontrollert, men ingen e-post faktisk er sendt. Når `RESEND_API_KEY` er satt, gjør du testen i steg 6 i `EPOST-OPPSETT.md`, eller kjører:

```powershell
$env:RESEND_API_KEY="re_..."; $env:TEST_TO="din.private@epost.no"; node scripts/test-api.mjs --live
```

## React-komponenter (shadcn-struktur)

Prosjektet støtter nå React-komponenter i shadcn-stil, ved siden av Astro:

- **`src/components/ui/`** er standardmappen for shadcn-komponenter. Importer dem med `@/components/ui/...`. Aliaset `@` peker til `src/` (se `tsconfig.json`).
- **Tailwind v4** lastes fra `src/styles/tailwind.css`, **uten** preflight (CSS-reset) og bare for filer i `src/components/ui`. Dermed kan det ikke endre designsystemet i `global.css`.
- **`components.json`** gjør at `npx shadcn@latest add <komponent>` legger nye komponenter på riktig sted. Ikke kjør `shadcn init`: den skriver om CSS-filene.
- React-komponenter brukes som «øyer» i `.astro`-filer, for eksempel `<Komponent client:visible />`. JavaScript lastes bare der en øy er brukt.

**I bruk nå:** `ScrollGradientReveal` (Cycloto) på forsiden, mellom FAQ og den avsluttende oppfordringen. Farger og tekst stilles inn i `src/pages/index.astro`.

**Sesongsnø:** `SnowKenBurns` (`src/components/ui/snow-effect-hero-section.tsx`) er lagt inn, men bare snølaget brukes, via `src/components/SnowOverlay.tsx`, i hero på forsiden. Snøen lastes med `client:afterload`, først etter at siden er ferdig lastet, så den ikke påvirker hastigheten. Den vises ikke for besøkende som har slått på «redusert bevegelse». **Slå av når vinteren er over:** sett `snow: false` i `src/data/site.ts`.

## Desember 2026: detaljer og interaktivitet

- **Bransjeviser:** erstattet av nettsidebyggeren, se under.
- **Sideoverganger** mellom sidene med View Transitions (bare CSS, ingen JavaScript). Headeren står stille under overgangen.
- **Lys som følger pekeren** på tjeneste- og pakkekort (`data-spotlight`). Bare med mus, og ikke ved redusert bevegelse.
- **Teknikkbånd:** fjernet fra forsiden.
- **Tekst om alder:** 17 år og nyoppstartet, i hero, på Om og som et nytt spørsmål med svar: «Du er 17 år. Kan jeg stole på at jobben blir gjort?»

## 23. desember 2026: ny forside

- **Nettsidebygger i hero** (`src/components/SiteBuilder.astro`): besøkende skriver bedriftsnavnet, velger bransje og ser en nettside med eget navn. Navn og bransje følger med til `/start` (lagres bare i fanen). Ingen React.
- **Kortere forside:** teknikkbåndet, tjenestekortene med ikoner, etikettene over overskriftene og den doble avslutningen er fjernet. Tjenestene står som prisliste under pakkene.
- **Fra prat til ferdig side** (`src/components/Journey.astro`): fire kort som legger seg oppå hverandre, med samtale, tilbud, skisse du kan dra til ferdig side, og eierskap. Erstatter tabellen og prosesslinjen.
- **«Mest valgt» er endret til «Anbefalt»**, fordi det ikke finnes kundetall bak påstanden ennå.
- Test: `node scripts/shoot-builder.cjs <utmappe>` (krever `npm run serve:local`). Bildene lages med `scripts/make-eksempler.mjs`.
- **Fangst-kobling:** `track.js` ligger i `Base.astro` og gjør bare noe for besøk med `?ref=`. Firmanavnet settes inn i H1, og koden følger med fra `/start` i varselet på e-post. Omtalt i personvernerklæringen.

## Justeringer etter lansering

- Forsiden: «Start prosjekt» kommer først. Navnefeltet er flyttet til selve vinduet som «Prøv med ditt navn».
- Skreddersydd design, lokal SEO og animasjoner er med i alle pakker.
- Fjernet små etiketter over seksjoner, 01/02/03-numre, ikonbokser og tofargede seksjonsoverskrifter.
- «Premium» brukes bare om pakken, ikke om nettsidene generelt.
- Animasjoner på forsiden: eksempelvinduet blar én runde gjennom stilene (stopper ved berøring), prosjektbildene vokser frem med scrollingen, og kortene i «Slik blir siden din til» spiller ut innholdet én gang. Alt er av ved redusert bevegelse.
- Sideoverganger (`@view-transition`): prosjektbildet følger med fra forsiden og /arbeid inn på prosjektsiden. Den generelle inntoningen ved scroll er fjernet.
- Pakketabellen på /priser viser alle tre pakkene på mobil.
