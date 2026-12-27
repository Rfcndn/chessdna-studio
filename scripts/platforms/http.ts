/** The platform answered with a refusal: nothing was published. */
export class Refused extends Error {}

/** Never put a token into an error message; logs of this repository are public. */
export const call = async (label: string, url: string, init: RequestInit = {}): Promise<{ res: Response; body: any }> => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(300_000) });
  const text = await res.text();
  let body: any = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = {};
  }
  if (!res.ok) {
    const reason = body?.error?.message ?? body?.error_description ?? body?.error ?? "no details";
    const message = `${label}: HTTP ${res.status}, ${typeof reason === "string" ? reason : JSON.stringify(reason)}`;
    // After a 5xx the request may still have gone through.
    throw res.status < 500 ? new Refused(message) : new Error(message);
  }
  return { res, body };
};
