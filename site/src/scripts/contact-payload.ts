/** Builds the JSON body sent to Web3Forms from the form and the enquiry list. */
export function buildPayload(form: FormData, products: string[], key: string): Record<string, string> {
  const out: Record<string, string> = {};
  form.forEach((v, k) => { if (typeof v === 'string') out[k] = v.trim(); });
  const who = out.company || out.name || 'website visitor';
  out.access_key = key;
  out.subject = `New enquiry — ${who}`;
  out.from_name = 'Mahavir Enterprise Website';
  out.products = products.length ? products.join(', ') : 'None';
  return out;
}
