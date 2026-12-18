function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

export function setPageSEO({ title, description, url, jsonLd }) {
  if (title) document.title = title;
  if (description) {
    setMeta("name", "description", description);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:description", description);
  }
  if (title) {
    setMeta("property", "og:title", title);
    setMeta("name", "twitter:title", title);
  }
  const canonicalUrl = url || window.location.href;
  setCanonical(canonicalUrl);
  setMeta("property", "og:url", canonicalUrl);

  const scriptId = "dynamic-jsonld";
  const existing = document.getElementById(scriptId);
  if (existing) existing.remove();

  if (jsonLd) {
    const script = document.createElement("script");
    script.id = scriptId;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}

export function clearDynamicJsonLd() {
  const existing = document.getElementById("dynamic-jsonld");
  if (existing) existing.remove();
}

export function buildListingSchema(l, url) {
  const isRemote = (l.mode || "").toLowerCase() === "remote" || (l.mode || "").toLowerCase() === "online";
  const empMap = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    Contract: "CONTRACTOR",
    Freelance: "CONTRACTOR",
  };

  // Use JobPosting schema for jobs, internships, fellowships, freelance
  if (["job", "internship", "fellowship", "freelance"].includes(l.type)) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: l.title,
      description: [
        l.description,
        l.pay ? `Compensation: ${l.pay}.` : "",
        l.duration ? `Duration: ${l.duration}.` : "",
        l.qualification ? `Qualification: ${l.qualification}.` : "",
        l.eligibility ? `Eligibility: ${l.eligibility}.` : "",
      ]
        .filter(Boolean)
        .join(" "),
      datePosted: l.postedDate || new Date().toISOString().split("T")[0],
      validThrough: l.deadline ? `${l.deadline}T23:59:59+05:30` : undefined,
      employmentType: l.type === "internship" ? "INTERN" : empMap[l.employment] || "FULL_TIME",
      hiringOrganization: {
        "@type": "Organization",
        name: l.company,
      },
      url,
      directApply: false,
    };

    if (isRemote) {
      schema.jobLocationType = "TELECOMMUTE";
      schema.applicantLocationRequirements = { "@type": "Country", name: "India" };
    } else {
      schema.jobLocation = {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: l.location || "India",
          addressCountry: "IN",
        },
      };
    }

    return schema;
  }

  // Use Event schema for hackathons, competitions, workshops
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: l.title,
    description: l.description || `${l.title} hosted by ${l.company}`,
    startDate: l.startDate || l.postedDate || new Date().toISOString().split("T")[0],
    endDate: l.endDate || l.deadline || undefined,
    eventAttendanceMode: isRemote
      ? "https://schema.org/OnlineEventAttendanceMode"
      : "https://schema.org/OfflineEventAttendanceMode",
    organizer: {
      "@type": "Organization",
      name: l.company,
    },
    url,
  };
}