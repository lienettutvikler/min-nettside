// Én kilde for kontaktinfo, priser og FAQ. Endre her, så oppdateres
// forside, prisside, konfigurator og strukturert data samtidig.
// Prisene ligger i ./pricing.js og deles med serverfunksjonen i /api.

/** Sann når feltet er fylt ut (ikke tomt og ikke en «[… – fylles inn]»-plassholder). */
export const filled = (s?: string) => !!s && !s.trim().startsWith('[');

export const site = {
  name: 'Lie Nettutvikler',
  owner: 'Emilian Lie',
  url: 'https://lienettutvikler.no',
  phone: '921 35 516',
  phoneHref: 'tel:+4792135516',
  phoneE164: '+4792135516',
  email: 'emilian@lienettutvikler.no',
  place: 'Hof, Vestfold',
  area: 'Jobber med kunder i hele Norge',
  responseTime: 'Svar innen 24 timer på hverdager',
  orgnr: '[ORG.NR – fylles inn]',
  year: new Date().getFullYear(),
  /** Sesongsnø i hero på forsiden. Sett til false når vinteren er over. */
  snow: true,
};

export const nav = [
  { href: '/tjenester', label: 'Tjenester' },
  { href: '/priser', label: 'Priser' },
  { href: '/arbeid', label: 'Arbeid' },
  { href: '/om', label: 'Om' },
  { href: '/kontakt', label: 'Kontakt' },
];

import { packages, addons, care, kr, estimate } from './pricing.js';
export { packages, addons, care, kr, estimate };
export type PackageId = 'start' | 'bedrift' | 'premium';

export const notIncluded = [
  'Domene (ca. 150–200 kr/år, betales direkte til registrar)',
  'Eventuelle tredjepartsabonnementer, for eksempel bookingtjeneste eller betalingsløsning',
];

export const faq = [
  {
    q: 'Hva koster en nettside?',
    a: `Pakkene starter på ${kr(packages[0].price)} for én side, ${kr(packages[1].price)} for en nettside med opptil 5 sider og ${kr(packages[2].price)} for Premium. Alle priser er eks. mva. Du får fast pris før jeg begynner, så du vet hva du betaler.`,
  },
  {
    q: 'Du er 17 år. Kan jeg stole på at jobben blir gjort?',
    a: 'Ja. Jeg er ny som bedrift, men alt avtales skriftlig: fast pris, hva som er med og når siden leveres. Du følger arbeidet på en egen testlenke underveis, og du betaler bare halvparten før jeg starter. Resten betaler du ved lansering. Som nyoppstartet er hver kunde viktig for meg, og prosjektet ditt får full oppmerksomhet.',
  },
  {
    q: 'Hvor lang tid tar det?',
    a: 'Start leveres på ca. 1 uke, Bedrift på 1–2 uker og Premium på 2–3 uker. Tiden regnes fra vi har avtalt innhold og du har sendt tekst og bilder.',
  },
  {
    q: 'Eier jeg nettsiden?',
    a: 'Ja. Domenet registreres på deg, og du eier design, tekst og kode når prosjektet er betalt. Det er ingen bindingstid.',
  },
  {
    q: 'Må jeg skrive tekstene selv?',
    a: `Du kjenner bedriften best, så det er fint om du sender stikkord eller utkast. I Bedrift og Premium hjelper jeg deg å forme teksten. Vil du at jeg skriver alt, legger du til tekstforfatting for ${kr(addons.find((a) => a.id === 'tekst')!.price)} per side.`,
  },
  {
    q: 'Hva skjer etter lansering?',
    a: `Du får en kort opplæring i hvordan siden fungerer. Vil du ha hosting, oppdateringer og hjelp løpende, kan du velge drift fra ${kr(care[0].price)}/mnd. Det er valgfritt.`,
  },
  {
    q: 'Hvordan betaler jeg?',
    a: 'Du får faktura: 50 % ved oppstart og 50 % ved lansering. Ingen betaling skjer i skjemaet på nettsiden.',
  },
  {
    q: 'Kan du forbedre nettsiden jeg allerede har?',
    a: 'Ja. En oppgradering forbedrer fart, mobilvisning og SEO på siden du har. Et redesign gir siden et helt nytt utseende og bygges som en ny pakke. Send meg adressen, så får du en ærlig vurdering av hva som lønner seg.',
  },
  {
    q: 'Jobber du bare med bedrifter i Vestfold?',
    a: 'Nei. Jeg holder til i Hof og tar gjerne oppdrag på webdesign i Vestfold, men jobber digitalt med kunder i hele Norge over telefon, video og e-post.',
  },
];

export const paymentFaq = [
  {
    q: 'Hvordan foregår betalingen?',
    a: 'Du får faktura i to deler: 50 % ved oppstart og 50 % ved lansering.',
  },
  {
    q: 'Er prisene med eller uten mva.?',
    a: 'Alle priser på nettsiden er oppgitt eks. mva.',
  },
  {
    q: 'Hva betyr «fra»-pris?',
    a: 'Pakkeprisen dekker alt som står i pakken. Trenger du noe utover det, for eksempel flere sider eller en spesiell funksjon, får du fast pris på det før jeg begynner. Prisen endrer seg ikke underveis uten at du har sagt ja.',
  },
  {
    q: 'Må jeg ha drift og vedlikehold?',
    a: 'Nei. Drift er valgfritt. Uten driftsavtale hjelper jeg deg å sette opp hosting på din egen konto.',
  },
];

// Ekte kundeuttalelser legges inn her. Seksjonen vises ikke før listen har innhold.
export const testimonials: { quote: string; name: string; role: string }[] = [];
