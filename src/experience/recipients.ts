import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface Recipient {
  id: string;
  name: string;
  created_at: string;
}

const LOCAL_KEY = "coffee_recipients_local";
const channelName = "coffee-recipients-local";

let mode: "remote" | "local" | "unknown" = "unknown";
let remoteChannel: RealtimeChannel | null = null;

// Once the database is unreachable, stop Realtime from retrying its websocket forever.
const goLocal = () => {
  mode = "local";
  if (remoteChannel) {
    supabase.removeChannel(remoteChannel);
    remoteChannel = null;
  }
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

export async function fetchRecipients(): Promise<Recipient[]> {
  try {
    const { data, error } = await supabase
      .from("coffee_recipients")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    mode = "remote";
    return data || [];
  } catch (err) {
    console.warn("Supabase unavailable, using local recipients", err);
    goLocal();
    return readLocal();
  }
}

export async function addRecipient(name: string): Promise<Recipient> {
  const local: Recipient = {
    id: crypto.randomUUID(),
    name,
    created_at: new Date().toISOString(),
  };
  if (mode !== "local") {
    try {
      const { data, error } = await supabase
        .from("coffee_recipients")
        .insert({ name })
        .select()
        .single();
      if (error) throw error;
      mode = "remote";
      return data;
    } catch (err) {
      console.warn("Supabase insert failed, saving locally", err);
      goLocal();
    }
  }
  writeLocal([local, ...readLocal()]);
  broadcast?.postMessage(local);
  return local;
}

export function subscribeRecipients(onInsert: (r: Recipient) => void): () => void {
  const channel =
    mode === "local"
      ? null
      : supabase
          .channel("coffee-realtime-3d")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "coffee_recipients" },
            (payload) => onInsert(payload.new as Recipient),
          )
          .subscribe();
  remoteChannel = channel;

  const onLocal = (e: MessageEvent<Recipient>) => onInsert(e.data);
  broadcast?.addEventListener("message", onLocal);

  return () => {
    if (channel && remoteChannel === channel) {
      supabase.removeChannel(channel);
      remoteChannel = null;
    }
    broadcast?.removeEventListener("message", onLocal);
  };
}
