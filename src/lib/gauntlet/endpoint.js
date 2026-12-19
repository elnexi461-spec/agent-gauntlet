/**
 * Talks to an agent the user hosts elsewhere. Only public http(s) addresses are
 * accepted: the app itself would happily fetch its own private network otherwise.
 */

const PRIVATE_HOST = /^(localhost|.*\.local|.*\.internal|0\.0\.0\.0|\[::1\]|::1)$/i;

function isPrivateHost(host) {
  if (PRIVATE_HOST.test(host)) return true;
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!v4) return false;
  const a = Number(v4[1]);
  const b = Number(v4[2]);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

export function checkEndpointUrl(raw) {
  let url;
  try {
    url = new URL(String(raw ?? "").trim());
  } catch {
    throw new Error("That does not look like a web address. It should start with https://");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("The address must start with https://");
  }
  if (isPrivateHost(url.hostname)) {
    throw new Error("That address is private, so this app cannot reach it. Use a public URL.");
  }
  return url;
}

/** POSTs one request to the user's agent and returns its parsed JSON reply. */
export async function askAgent(endpoint, body, timeoutMs = 12000) {
  const url = checkEndpointUrl(endpoint?.url);
  const headers = { "content-type": "application/json" };
  const name = String(endpoint?.header ?? "").trim();
  const value = String(endpoint?.value ?? "").trim();
  if (name && value) headers[name] = value;

  let res;
  try {
    res = await fetch(url.href, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw new Error(`Could not reach your endpoint: ${e?.message ?? "network error"}`);
  }

  const text = await res.text();
  if (!res.ok) throw new Error(`Your endpoint answered ${res.status}: ${text.slice(0, 160)}`);
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Your endpoint did not reply with JSON.");
  }
}