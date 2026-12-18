import { onRequestGet as listingsHandler } from "./functions/api/listings.js";
import { onRequestGet as llmsHandler } from "./functions/llms.txt.js";
import { onRequestGet as sitemapHandler } from "./functions/sitemap.xml.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const context = { request, env, ctx };

    if (url.pathname === "/api/listings") {
      return listingsHandler(context);
    }
    if (url.pathname === "/llms.txt") {
      return llmsHandler(context);
    }
    if (url.pathname === "/sitemap.xml") {
      return sitemapHandler(context);
    }

    // Serve static files / React SPA from dist/
    return env.ASSETS.fetch(request);
  },
};