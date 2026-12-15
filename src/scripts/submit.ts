// Felles innsending til /api/inquiry med tidsavbrudd og tydelige feil.
export type SubmitResult =
  | { ok: true }
  | { ok: false; message: string; fields?: Record<string, string> };

export async function submitInquiry(payload: Record<string, unknown>): Promise<SubmitResult> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch('/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    let data: any = null;
    try { data = await res.json(); } catch { /* ikke JSON */ }
    if (res.ok && data?.ok) return { ok: true };
    return {
      ok: false,
      message: data?.message || 'Meldingen kunne ikke sendes akkurat nå.',
      fields: data?.fields,
    };
  } catch {
    return { ok: false, message: 'Fikk ikke kontakt med serveren. Sjekk nettforbindelsen og prøv igjen.' };
  } finally {
    clearTimeout(timer);
  }
}

/** Viser feltfeil ved siden av feltene og setter aria-invalid. Returnerer første ugyldige felt. */
export function showFieldErrors(form: HTMLFormElement, fields: Record<string, string> = {}) {
  let first: HTMLElement | null = null;
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => (el.textContent = ''));
  form.querySelectorAll<HTMLElement>('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  for (const [name, msg] of Object.entries(fields)) {
    const input = form.querySelector<HTMLElement>(`[name="${name}"]`);
    const err = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
    if (input) { input.setAttribute('aria-invalid', 'true'); first ??= input; }
    if (err) err.textContent = msg;
  }
  return first;
}

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
