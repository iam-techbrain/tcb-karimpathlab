// Cloudflare Worker entry point (OpenNext / Next.js compatible)
export default {
  async fetch(request: Request, env: { ASSETS?: { fetch: typeof fetch } }): Promise<Response> {
    if (env?.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Karim Path Lab Worker Ready", { status: 200 });
  },
};
