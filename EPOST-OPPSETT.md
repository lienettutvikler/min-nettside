# E-postoppsett: Resend + Domeneshop + Zoho

Denne guiden får skjemaene på nettsiden til å sende e-post fra `post@lienettutvikler.no` uten at de havner i søppelpost, og **uten å røre Zoho-innboksen din**.

## Slik henger det sammen

```
Skjema på nettsiden ──▶ /api/inquiry (Vercel) ──▶ Resend ──▶ emilian@lienettutvikler.no (Zoho)
                                                        └──▶ kunden (bekreftelse)
```

- **Zoho** tar fortsatt imot all e-post til domenet. MX-postene skal **ikke** endres.
- **Resend** brukes bare til å *sende* e-post fra skjemaene. Oppsettet ligger på et eget underdomene (`send.lienettutvikler.no`), slik at det ikke kolliderer med Zoho.
- API-nøkkelen ligger bare i Vercel, aldri i koden eller i nettleseren.

Tidsbruk: ca. 20 minutter, pluss ventetid på DNS (vanligvis 5–30 minutter, i sjeldne tilfeller opptil 24 timer).

---

## Steg 1: Opprett konto og domene i Resend

1. Gå til <https://resend.com> og opprett en gratis konto. Gratisnivået dekker 3 000 e-poster i måneden, mer enn nok for skjemaene.
2. Gå til **Domains → Add Domain**.
3. Skriv `lienettutvikler.no`.
4. Velg region **Ireland (eu-west-1)**, så data behandles i EU.
5. Resend viser nå 3–4 DNS-poster. **La fanen stå åpen**, du trenger verdiene i steg 2.

## Steg 2: Legg inn DNS-postene hos Domeneshop

1. Logg inn på <https://domene.shop> → **Mine domener** → `lienettutvikler.no` → **DNS-pekere**.
2. Legg inn postene under med **Legg til ny peker**. I feltet *Vertsnavn* skriver du bare delen *foran* domenet (Domeneshop legger til `.lienettutvikler.no` selv).

| Type | Vertsnavn | Verdi | Prioritet |
|---|---|---|---|
| **TXT** (DKIM) | `resend._domainkey` | Kopier den lange `p=MIGf...`-verdien fra Resend | – |
| **MX** | `send` | `feedback-smtp.eu-west-1.amazonses.com` (bruk nøyaktig verdien Resend viser) | `10` |
| **TXT** (SPF for underdomenet) | `send` | `v=spf1 include:amazonses.com ~all` | – |
| **TXT** (DMARC) | `_dmarc` | `v=DMARC1; p=none; rua=mailto:emilian@lienettutvikler.no; adkim=r; aspf=r` | – |

> **Bruk alltid verdiene Resend viser deg** hvis de avviker fra tabellen. Regionen kan påvirke MX-verdien.

### Viktig: ikke ødelegg Zoho

- **Ikke endre eller slett** MX-postene for selve domenet (vertsnavn tomt eller `@`). De skal fortsatt peke til Zoho, for eksempel `mx.zoho.eu`, `mx2.zoho.eu` og `mx3.zoho.eu`.
- **Ikke lag en ny SPF-post på rotdomenet.** Du skal bare ha *én* TXT-post som starter med `v=spf1` på rotdomenet, og den skal fortsatt inneholde Zoho, for eksempel `v=spf1 include:zoho.eu ~all`. Resend-SPF-en ligger på `send`, ikke på roten.
- **DMARC:** Har du allerede en `_dmarc`-post, skal du *ikke* lage en til. Rediger den du har.
- Sjekk at Zoho-DKIM er aktiv (i Zoho Mail Admin → Domains → Email Configuration → DKIM). Da er både Zoho-post og skjema-post signert.

## Steg 3: Bekreft domenet i Resend

1. Vent 5–30 minutter.
2. Trykk **Verify DNS Records** i Resend. Alle postene skal bli grønne (*Verified*).
3. Blir noe stående som *Pending*, dobbeltsjekk vertsnavnet. En vanlig feil er å skrive `resend._domainkey.lienettutvikler.no` i feltet, slik at det blir dobbelt.

## Steg 4: Lag API-nøkkel og legg den i Vercel

1. I Resend: **API Keys → Create API Key**.
   - Navn: `lienettutvikler-vercel`
   - Permission: **Sending access**
   - Domain: `lienettutvikler.no`
2. Kopier nøkkelen. Den starter med `re_` og vises bare én gang.
3. I Vercel: åpne prosjektet → **Settings → Environment Variables** og legg inn:

| Navn | Verdi | Miljø |
|---|---|---|
| `RESEND_API_KEY` | `re_...` (nøkkelen din) | Production, Preview |
| `MAIL_FROM` | `Lie Nettutvikler <post@lienettutvikler.no>` | Production, Preview (valgfri, dette er standard) |
| `MAIL_TO` | `emilian@lienettutvikler.no` | Production, Preview (valgfri, dette er standard) |

4. Gå til **Deployments** og trykk **Redeploy** på siste deploy, så funksjonen får de nye variablene.

## Steg 5: Opprett `post@` i Zoho (anbefalt)

E-postene sendes *fra* `post@lienettutvikler.no`. Svar fra kunder går til riktig sted uansett, fordi svar-adressen er satt. Men noen svarer på feil adresse eller sender til `post@` senere.

I Zoho Mail Admin: legg til `post@lienettutvikler.no` som **alias** på kontoen din (Users → din bruker → Email Alias). Da havner alt i samme innboks.

## Steg 6: Test

1. Gå til <https://lienettutvikler.no/kontakt> og send en melding til deg selv med en annen e-postadresse, for eksempel Gmail.
2. Sjekk at:
   - [ ] `emilian@lienettutvikler.no` får «Ny melding fra …»
   - [ ] Gmail-adressen får «Takk for meldingen din»
   - [ ] Når du trykker *Svar* på e-posten i Zoho, går svaret til kunden
3. Gjør det samme på <https://lienettutvikler.no/start>.
4. Sjekk spam-poengsummen: gå til <https://www.mail-tester.com>, kopier adressen den gir deg, og bruk den som e-post i kontaktskjemaet. Du bør få **9/10 eller bedre**.
5. I Gmail kan du åpne e-posten → ⋮ → **Vis original**. Der skal det stå `SPF: PASS`, `DKIM: PASS` og `DMARC: PASS`.

## Steg 7: Stram inn DMARC (etter 2–4 uker)

Når alt har fungert en stund, kan du endre DMARC-posten fra `p=none` til `p=quarantine`:

```
v=DMARC1; p=quarantine; rua=mailto:emilian@lienettutvikler.no; adkim=r; aspf=r
```

Det gjør det vanskeligere for andre å sende falsk e-post i ditt navn. Bytt **bare** når du har sett at både Zoho-post og skjema-post går gjennom med DMARC: PASS.

---

## Feilsøking

| Problem | Løsning |
|---|---|
| Skjemaet viser «E-posten kunne ikke sendes akkurat nå» | Se **Vercel → Logs** for `/api/inquiry`. Står det `RESEND_API_KEY mangler`, er variabelen ikke satt, eller du har ikke redeployet. Står det `Resend-feil 403`, er domenet ikke verifisert ennå. |
| E-posten havner i søppelpost | Sjekk at DKIM og SPF er *Verified* i Resend, og at DMARC finnes. Kjør mail-tester.com. |
| Zoho slutter å motta e-post | Du har endret MX på rotdomenet. Sett MX tilbake til Zoho sine verdier (Zoho Mail Admin → Domains → MX). |
| «Du har sendt mange forespørsler» | Rate limiting: maks 5 innsendinger per 10 minutter fra samme IP-adresse. Vent 10 minutter. |

## Teste lokalt (valgfritt)

```bash
npm install
npm run build
node scripts/test-api.mjs                       # tester validering, spamvern osv. uten å sende
EMAIL_DRY_RUN=1 node scripts/serve-local.mjs    # hele nettsiden + API på http://localhost:4322
```

For å sende en ekte test-e-post lokalt (PowerShell):

```powershell
$env:RESEND_API_KEY="re_..."; $env:TEST_TO="din.private@epost.no"; node scripts/test-api.mjs --live
```

## Bytte til Zoho SMTP i stedet

Hvis du heller vil sende gjennom Zoho, må `sendMail()` i `api/inquiry.js` byttes til SMTP (for eksempel med `nodemailer` mot `smtp.zoho.eu:465` og et app-passord). Resend anbefales fordi det gir bedre leveringsstatistikk og ikke bruker av Zoho-kvoten din.
