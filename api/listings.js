// Vercel Serverless Function: /api/listings (also served at /llms.txt)
// Reads live opportunities directly from Firestore REST API so ChatGPT, Gemini,
// Claude, and Perplexity can fetch all listings without executing JavaScript.

function unwrapValue(val) {
  if (!val || typeof val !== "object") return null;
  if ("stringValue" in val) return val.stringValue;
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("booleanValue" in val) return val.booleanValue;
  if ("timestampValue" in val) return val.timestampValue;
  if ("arrayValue" in val) {
    return (val.arrayValue.values || []).map(unwrapValue);
  }
  if ("mapValue" in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = unwrapValue(v);
    }
    return out;
  }
  return null;
}

function parseDoc(doc) {
  const id = doc.name.split("/").pop();
  const obj = { id };
  for (const [k, v] of Object.entries(doc.fields || {})) {
    obj[k] = unwrapValue(v);
  }
  return obj;
}

export default async function handler(req, res) {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID || "opportunityhub-5b81d";
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/listings?pageSize=300`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: "Firestore fetch failed", details: errText });
    }

    const json = await response.json();
    let listings = (json.documents || []).map(parseDoc);

    // Optional query filters: ?type=job&mode=Remote&source=Unstop
    const { type, mode, source, format } = req.query || {};
    if (type) {
      listings = listings.filter((l) => (l.type || "").toLowerCase() === String(type).toLowerCase());
    }
    if (mode) {
      listings = listings.filter((l) => (l.mode || "").toLowerCase() === String(mode).toLowerCase());
    }
    if (source) {
      listings = listings.filter((l) => (l.source || "").toLowerCase() === String(source).toLowerCase());
    }

    // Sort newest first
    listings.sort((a, b) => String(b.postedDate || "").localeCompare(String(a.postedDate || "")));

    // Cache on Vercel Edge for 5 minutes
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.setHeader("Access-Control-Allow-Origin", "*");

    if (format === "json") {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      return res.status(200).json({
        count: listings.length,
        updatedAt: new Date().toISOString(),
        listings,
      });
    }

    // Default: Clean Markdown/plain-text format optimized for ChatGPT & Gemini
    const lines = [
      "# OpportunityHub — Live Opportunities Directory",
      `Total active listings: ${listings.length}`,
      `JSON API: /api/listings?format=json`,
      `Filter examples: /api/listings?type=job | /api/listings?type=internship | /api/listings?type=hackathon`,
      "",
      ...listings.map((l, i) => {
        const meta = [
          l.type && `Type: ${l.type}`,
          l.pay && `Pay/Prize: ${l.pay}`,
          l.mode && `Mode: ${l.mode}`,
          l.location && `Location: ${l.location}`,
          l.duration && `Duration: ${l.duration}`,
          l.deadline && `Deadline: ${l.deadline}`,
          l.source && `Source: ${l.source}`,
        ]
          .filter(Boolean)
          .join(" | ");

        return [
          `## ${i + 1}. ${l.title || "Untitled"} — ${l.company || "Unknown"}`,
          meta,
          l.description ? `Description: ${l.description}` : "",
          l.applyUrl ? `Apply: ${l.applyUrl}` : "",
          "",
        ]
          .filter(Boolean)
          .join("\n");
      }),
    ];

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.status(200).send(lines.join("\n"));
  } catch (err) {
    return res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
}
