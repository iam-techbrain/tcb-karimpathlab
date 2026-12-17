// Cloudflare Worker entry point (OpenNext / Next.js + D1 binding)
export interface Env {
  ASSETS?: { fetch: typeof fetch };
  DB?: any;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (env?.DB) {
      (globalThis as any).__CF_DB__ = env.DB;
    }
    if (env?.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Karim Path Lab Worker Ready", { status: 200 });
  },
};
