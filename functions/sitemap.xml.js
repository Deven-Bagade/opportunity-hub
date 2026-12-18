export async function onRequestGet(context) {
  const projectId = context.env.VITE_FIREBASE_PROJECT_ID || "opportunityhub-5b81d";
  const origin = new URL(context.request.url).origin;
  const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/listings?pageSize=300`;

  try {
    const res = await fetch(firestoreUrl);
    const json = res.ok ? await res.json() : { documents: [] };
    const docs = json.documents || [];

    const today = new Date().toISOString().split("T")[0];

    const urls = [
      `  <url>\n    <loc>${origin}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
      ...docs.map((doc) => {
        const id = doc.name.split("/").pop();
        const lastmod =
          doc.fields?.postedDate?.stringValue ||
          (doc.updateTime ? doc.updateTime.split("T")[0] : today);
        return `  <url>\n    <loc>${origin}/listing/${id}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
      }),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    return new Response(`Error generating sitemap: ${err.message}`, { status: 500 });
  }
}