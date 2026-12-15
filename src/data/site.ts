// Én kilde for kontaktinfo, priser og FAQ. Endre her, så oppdateres
// forside, prisside, konfigurator og strukturert data samtidig.
// NB: api/_lib/pricing.js har en kopi av prisene for server-side validering.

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
  year: 2026,
};

export const nav = [
  { href: '/tjenester', label: 'Tjenester' },
  { href: '/priser', label: 'Priser' },
  { href: '/arbeid', label: 'Arbeid' },
  { href: '/om', label: 'Om' },
  { href: '/kontakt', label: 'Kontakt' },
];

export const kr = (n: number) => n.toLocaleString('nb-NO').replace(/ /g, ' ') + ' kr';

export type PackageId = 'start' | 'bedrift' | 'premium';

export const packages: {
  id: PackageId;
  name: string;
  price: number;
  pages: string;
  delivery: string;
  lead: string;
  featured?: boolean;
  features: string[];
  includes: string[]; // tillegg som allerede er inkludert
}[] = [
  {
    id: 'start',
    name: 'Start',
    price: 6900,
    pages: '1 side',
    delivery: 'ca. 1 uke',
    lead: 'En tydelig landingsside for deg som trenger å være på nett raskt og ordentlig.',
    features: [
      'Landingsside (1 side)',
      'Mobiltilpasset',
      'Kontaktskjema',
      'Grunnleggende SEO',
      'Google Maps',
      'Levering ca. 1 uke',
    ],
    includes: [],
  },
  {
    id: 'bedrift',
    name: 'Bedrift',
    price: 12900,
    pages: 'Opptil 5 sider',
    delivery: '1–2 uker',
    lead: 'En komplett nettside for bedriften som vil bli funnet lokalt og fremstå solid.',
    featured: true,
    features: [
      'Opptil 5 sider',
      'Alt i Start',
      'Lokal SEO-oppsett',
      'Google-bedriftsprofil',
      'Animasjoner',
      'Galleri',
      'Hjelp med tekst',
      'Levering 1–2 uker',
    ],
    includes: [],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 19900,
    pages: 'Opptil 10 sider',
    delivery: '2–3 uker',
    lead: 'Skreddersydd design og ekstra funksjoner for deg som vil skille deg tydelig ut.',
    features: [
      'Opptil 10 sider',
      'Skreddersydd design',
      'Alt i Bedrift',
      'Bookingsystem eller avansert funksjon',
      'Tospråklig (NO/EN)',
      'Logodesign',
      'Prioritert support',
      'Levering 2–3 uker',
    ],
    includes: ['booking', 'tosprak', 'logo'],
  },
];

export const addons: { id: string; name: string; price: number; unit?: string; perUnit?: boolean; note?: string }[] = [
  { id: 'side', name: 'Ekstra side', price: 900, unit: 'per side', perUnit: true },
  { id: 'logo', name: 'Logodesign', price: 1900 },
  { id: 'booking', name: 'Bookingsystem', price: 1900 },
  { id: 'tosprak', name: 'Tospråklig nettside (NO/EN)', price: 2500 },
  { id: 'epost', name: 'Oppsett av firma-e-post', price: 900 },
  { id: 'tekst', name: 'Tekstforfatting', price: 600, unit: 'per side', perUnit: true },
];

export const care = [
  {
    id: 'basis',
    name: 'Basis',
    price: 490,
    features: ['Hosting', 'Sikkerhetsoppdateringer og overvåking', 'Små endringer ved behov'],
  },
  {
    id: 'pluss',
    name: 'Pluss',
    price: 990,
    features: ['Alt i Basis', 'Innholdsoppdateringer', 'Månedlig rapport'],
  },
];

export const notIncluded = [
  'Domene (ca. 150–200 kr/år, betales direkte til registrar)',
  'Eventuelle tredjepartsabonnementer, for eksempel bookingtjeneste eller betalingsløsning',
];

export const faq = [
  {
    q: 'Hva koster en nettside?',
    a: `Pakkene starter på ${kr(6900)} for en landingsside, ${kr(12900)} for en nettside med opptil 5 sider og ${kr(19900)} for Premium. Alle priser er eks. mva. Du får fast pris før jeg begynner, så du vet hva du betaler.`,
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
    a: 'Du kjenner bedriften best, så det er fint om du sender stikkord eller utkast. I Bedrift og Premium hjelper jeg deg å forme teksten. Vil du at jeg skriver alt, legger du til tekstforfatting for 600 kr per side.',
  },
  {
    q: 'Hva skjer etter lansering?',
    a: `Du får en kort opplæring i hvordan siden fungerer. Vil du ha hosting, oppdateringer og hjelp løpende, kan du velge drift fra ${kr(490)}/mnd. Det er valgfritt.`,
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
    a: 'Nei. Jeg holder til i Hof i Vestfold, men jobber digitalt med kunder i hele Norge over telefon, video og e-post.',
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
