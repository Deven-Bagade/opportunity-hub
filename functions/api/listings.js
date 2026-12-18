function unwrapValue(val) {
  if (!val || typeof val !== "object") return null;
  if ("stringValue" in val) return val.stringValue;
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("booleanValue" in val) return val.booleanValue;
  if ("timestampValue" in val) return val.timestampValue;
  if ("arrayValue" in val) return (val.arrayValue.values || []).map(unwrapValue);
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

export async function onRequestGet(context) {
  const projectId = context.env.VITE_FIREBASE_PROJECT_ID || "opportunityhub-5b81d";
  const reqUrl = new URL(context.request.url);
  const origin = reqUrl.origin;
  const { searchParams } = reqUrl;

  const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/listings?pageSize=300`;

  try {
    const res = await fetch(firestoreUrl);
    if (!res.ok) {
      return new Response(JSON.stringify({ error: "Firestore fetch failed" }), {
        status: res.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const json = await res.json();
    let listings = (json.documents || []).map(parseDoc);

    const type = searchParams.get("type");
    const mode = searchParams.get("mode");
    const source = searchParams.get("source");
    const format = searchParams.get("format");

    if (type) listings = listings.filter((l) => (l.type || "").toLowerCase() === type.toLowerCase());
    if (mode) listings = listings.filter((l) => (l.mode || "").toLowerCase() === mode.toLowerCase());
    if (source) listings = listings.filter((l) => (l.source || "").toLowerCase() === source.toLowerCase());

    listings.sort((a, b) => String(b.postedDate || "").localeCompare(String(a.postedDate || "")));

    const commonHeaders = {
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    };

    if (format === "json") {
      return new Response(
        JSON.stringify({ count: listings.length, updatedAt: new Date().toISOString(), listings }),
        { headers: { ...commonHeaders, "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    const lines = [
      "# OpportunityHub — Live Opportunities Directory",
      `Website: ${origin}`,
      `Total active listings: ${listings.length}`,
      `JSON API: ${origin}/api/listings?format=json`,
      `Filter examples: ${origin}/api/listings?type=job | ${origin}/api/listings?type=internship`,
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
          `Details: ${origin}/listing/${l.id}`,
          l.applyUrl ? `Apply: ${l.applyUrl}` : "",
          "",
        ]
          .filter(Boolean)
          .join("\n");
      }),
    ];

    return new Response(lines.join("\n"), {
      headers: { ...commonHeaders, "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}