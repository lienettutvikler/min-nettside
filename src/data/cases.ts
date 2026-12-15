import type { ImageMetadata } from 'astro';
import ccForside from '../assets/arbeid/clean-carz-forside.png';
import ccMobil from '../assets/arbeid/clean-carz-mobil.png';
import ccTjenester from '../assets/arbeid/clean-carz-tjenester.png';
import ccOm from '../assets/arbeid/clean-carz-om-oss.png';
import ccBestill from '../assets/arbeid/clean-carz-bestill.png';
import hvForside from '../assets/arbeid/handverker-forside.png';
import hvMobil from '../assets/arbeid/handverker-mobil.png';
import hvTjenester from '../assets/arbeid/handverker-tjenester.png';
import hvOm from '../assets/arbeid/handverker-om-oss.png';
import hvKontakt from '../assets/arbeid/handverker-kontakt.png';

export interface Case {
  slug: string;
  name: string;
  industry: string;
  place: string;
  kind: string;
  year: string;
  live: string | null; // null = ikke publisert for øyeblikket
  summary: string;
  challenge: string[];
  solution: string[];
  delivered: string[];
  result: string;
  desktop: ImageMetadata;
  mobile: ImageMetadata;
  gallery: { src: ImageMetadata; alt: string; caption: string }[];
}

export const cases: Case[] = [
  {
    slug: 'clean-carz',
    name: 'Clean Carz',
    industry: 'Bilpleie',
    place: 'Straumen',
    kind: 'Ny nettside med booking',
    year: '2026',
    live: null, // [LENKE – cleancarz.netlify.app er ikke lenger publisert. Legg inn ny adresse her.]
    summary: 'En mørk, filmatisk nettside for en bilpleier som vil fremstå premium og gjøre det enkelt å bestille time.',
    challenge: [
      'Clean Carz tilbyr bilpleie i Straumen og konkurrerer på kvalitet, ikke på laveste pris. Nettsiden måtte vise det med én gang.',
      'Kundene skulle raskt forstå hva de ulike tjenestene koster, og kunne bestille uten å ringe.',
    ],
    solution: [
      'Et mørkt, filmatisk uttrykk med store bilder av lakk og detaljer, kombinert med korte og selvsikre overskrifter.',
      'En egen side for tjenester og priser, og en bestillingsside der kunden velger tjeneste, dato og tid i én flyt.',
      'Fire tydelige steg på forsiden forklarer hvordan det fungerer, fra bestilling til ferdig bil.',
    ],
    delivered: ['Forside', 'Tjenester og priser', 'Om oss', 'Bestilling av time', 'Mobiltilpasset', 'Kart og kontaktinfo'],
    result: '[RESULTAT – fylles inn]',
    desktop: ccForside,
    mobile: ccMobil,
    gallery: [
      { src: ccForside, alt: 'Forsiden til Clean Carz med en svart bil i regn og overskriften «Ren bil. Det er hele poenget.»', caption: 'Forside' },
      { src: ccTjenester, alt: 'Tjenestesiden til Clean Carz med oversikt over tjenester og priser', caption: 'Tjenester og priser' },
      { src: ccBestill, alt: 'Bestillingssiden til Clean Carz der kunden velger tjeneste, dato og tid', caption: 'Bestilling' },
      { src: ccOm, alt: 'Om oss-siden til Clean Carz', caption: 'Om oss' },
    ],
  },
  {
    slug: 'handverker',
    name: 'Håndverkernettside',
    industry: 'Bygg og anlegg',
    place: 'Konseptprosjekt',
    kind: 'Konsept for håndverkere',
    year: '2026',
    live: 'https://hndverkernettside.netlify.app/',
    summary: 'Et ferdig konsept for nettside til håndverker- og byggefirma, med teknisk tegning som visuelt grep og tydelige tjenester.',
    challenge: [
      'Mange håndverksbedrifter har nettsider som ikke viser hvor solid arbeid de faktisk gjør. Det er vanskelig å skille seg ut når alle bruker de samme malene.',
      'Konseptet skulle være lett å tilpasse til en ekte bedrift og gjøre det enkelt for kunden å ta kontakt.',
    ],
    solution: [
      'En mørk, presis design med en teknisk husillustrasjon som signaliserer fagkunnskap og kvalitet.',
      'Tjenestene (renovering, tømrer, gulv, maling, mur og flis, rør) presenteres hver for seg, med tydelige knapper for å ringe eller sende forespørsel.',
      'Egne sider for tjenester, om oss og kontakt, slik at innholdet er lett å finne både for kunder og Google.',
    ],
    delivered: ['Forside', 'Tjenester', 'Om oss', 'Kontakt', 'Mobiltilpasset', 'Klar til å tilpasses'],
    result: '[RESULTAT – fylles inn]',
    desktop: hvForside,
    mobile: hvMobil,
    gallery: [
      { src: hvForside, alt: 'Forsiden til håndverkerkonseptet med en teknisk illustrasjon av et hus', caption: 'Forside' },
      { src: hvTjenester, alt: 'Tjenestesiden til håndverkerkonseptet med renovering, tømrerarbeid, gulvlegging og flere tjenester', caption: 'Tjenester' },
      { src: hvOm, alt: 'Om oss-siden til håndverkerkonseptet', caption: 'Om oss' },
      { src: hvKontakt, alt: 'Kontaktsiden til håndverkerkonseptet med skjema', caption: 'Kontakt' },
    ],
  },
];
