export interface Recipient {
  id: string;
  name: string;
  linkedin_url?: string | null;
  created_at: string;
}

const API = "/api/coffee";
const LOCAL_KEY = "coffee_recipients_local";
const channelName = "coffee-recipients-local";

let mode: "remote" | "local" | "unknown" = "unknown";
let lastId = 0;

const goLocal = () => {
  mode = "local";
};

const readLocal = (): Recipient[] => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
};

const writeLocal = (list: Recipient[]) => {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 500)));
  } catch {
    /* storage unavailable */
  }
};

const broadcast = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(channelName) : null;

export const isLocalMode = () => mode === "local";

export function isLinkedInProfileUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();
    if (host !== "linkedin.com") {
      return false;
    }

    return /\/in\/[^/]+/i.test(url.pathname) || /\/mwlite\/in\/[^/]+/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function normalizeLinkedInUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const maxId = (recipients: Recipient[]) =>
  recipients.reduce((max, recipient) => {
    const id = Number(recipient.id);
    return Number.isFinite(id) ? Math.max(max, id) : max;
  }, 0);

export async function fetchRecipients(): Promise<Recipient[]> {
  try {
    const response = await fetch(API, { cache: "no-store" });
    if (!response.ok) throw new Error(`Coffee API returned ${response.status}`);
    const data = (await response.json()) as { recipients: Recipient[] };
    if (!Array.isArray(data.recipients)) throw new Error("Coffee API returned invalid data");
    mode = "remote";
    lastId = Math.max(lastId, maxId(data.recipients));
    return [...data.recipients].sort((a, b) => Number(b.id) - Number(a.id));
  } catch (err) {
    console.warn("Coffee API unavailable, using local recipients", err);
    goLocal();
    return readLocal();
  }
}

export async function addRecipient(name: string, linkedinUrl: string): Promise<Recipient> {
  const local: Recipient = {
    id: crypto.randomUUID(),
    name,
    linkedin_url: linkedinUrl,
    created_at: new Date().toISOString(),
  };
  if (mode !== "local") {
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, linkedinUrl }),
      });
      if (!response.ok) throw new Error(`Coffee API returned ${response.status}`);
      const data = (await response.json()) as { recipient: Recipient };
      if (!data.recipient) throw new Error("Coffee API returned invalid data");
      mode = "remote";
      return data.recipient;
    } catch (err) {
      console.warn("Coffee API insert failed, saving locally", err);
      goLocal();
    }
  }
  writeLocal([local, ...readLocal()]);
  broadcast?.postMessage(local);
  return local;
}

export function subscribeRecipients(onInsert: (r: Recipient) => void): () => void {
  const onLocal = (e: MessageEvent<Recipient>) => onInsert(e.data);
  broadcast?.addEventListener("message", onLocal);

  let polling = false;
  const poll = async () => {
    if (mode !== "remote" || document.hidden || polling) return;
    polling = true;
    try {
      const response = await fetch(`${API}?since=${lastId}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Coffee API returned ${response.status}`);
      const data = (await response.json()) as { recipients: Recipient[] };
      if (!Array.isArray(data.recipients)) throw new Error("Coffee API returned invalid data");
      lastId = Math.max(lastId, maxId(data.recipients));
      data.recipients
        .sort((a, b) => Number(a.id) - Number(b.id))
        .forEach((recipient) => onInsert(recipient));
    } catch {
      // Keep polling after transient API failures.
    } finally {
      polling = false;
    }
  };
  const interval = mode === "local" ? null : window.setInterval(() => void poll(), 10_000);

  return () => {
    if (interval !== null) window.clearInterval(interval);
    broadcast?.removeEventListener("message", onLocal);
  };
}
