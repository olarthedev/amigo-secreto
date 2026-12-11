import "server-only";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

let client: SupabaseClient<Database> | null = null;

export function supabaseAdmin() {
  if (!client) {
    client = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: { persistSession: false },
        // Next.js parchea el fetch global y lo cachea por defecto; sin esto, las
        // consultas a Supabase pueden servir datos viejos (p. ej. status "open"
        // después del sorteo) aunque la página se renderice de forma dinámica.
        global: {
          fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
        },
      },
    );
  }
  return client;
}
