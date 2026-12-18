// ---- Field library: every extra field an opportunity can have -------------
export const FIELDS = {
  employment: { label: "Employment type", kind: "select", options: ["Full-time", "Part-time", "Contract", "Freelance"], short: true },
  experience: { label: "Experience", kind: "select", options: ["Fresher", "0–1 years", "1–3 years", "3–5 years", "5+ years"], short: true },
  department: { label: "Department / domain", kind: "text", ph: "Engineering, Design, Marketing…" },
  openings: { label: "Openings", kind: "number", ph: "5", short: true },
  qualification: { label: "Qualification", kind: "text", ph: "B.Tech / any graduate" },
  duration: { label: "Duration", kind: "text", ph: "3 months", short: true },
  startDate: { label: "Starts on", kind: "date" },
  endDate: { label: "Ends on", kind: "date" },
  ppo: { label: "Pre-placement offer possible", kind: "check" },
  teamSize: { label: "Team size", kind: "text", ph: "1–4", short: true },
  level: { label: "Level", kind: "select", options: ["School", "College", "Undergraduate", "Postgraduate", "PhD", "National", "International", "Open to all"], short: true },
  fee: { label: "Registration fee", kind: "text", ph: "Free / ₹500", short: true },
  themes: { label: "Themes / tracks", kind: "text", ph: "AI, Fintech, Web3" },
  coverage: { label: "What it covers", kind: "text", ph: "Tuition, travel, living costs" },
  eligibility: { label: "Eligibility", kind: "text", ph: "Open to all students in India" },
  perks: { label: "Perks & benefits", kind: "text", ph: "Certificate, swag, mentorship" },
  process: { label: "Selection process", kind: "text", ph: "Test → Interview" },
  certificate: { label: "Certificate provided", kind: "check" },
  contactEmail: { label: "Contact email", kind: "email", ph: "hr@company.com" },
};

// ---- Types: which fields each one uses and how pay is labelled ------------
export const TYPES = [
  { id: "job", label: "Jobs", one: "Job", pay: "Salary", fields: ["employment", "experience", "department", "openings", "qualification", "perks", "process", "contactEmail"] },
  { id: "internship", label: "Internships", one: "Internship", pay: "Stipend", fields: ["employment", "duration", "startDate", "openings", "qualification", "ppo", "perks", "process", "contactEmail"] },
  { id: "hackathon", label: "Hackathons", one: "Hackathon", pay: "Prize pool", fields: ["teamSize", "startDate", "endDate", "fee", "themes", "eligibility", "certificate", "perks", "contactEmail"] },
  { id: "competition", label: "Competitions", one: "Competition", pay: "Prize", fields: ["teamSize", "level", "startDate", "endDate", "fee", "eligibility", "certificate", "contactEmail"] },
  { id: "scholarship", label: "Scholarships", one: "Scholarship", pay: "Award amount", fields: ["level", "coverage", "eligibility", "openings", "process", "contactEmail"] },
  { id: "fellowship", label: "Fellowships", one: "Fellowship", pay: "Stipend / grant", fields: ["duration", "startDate", "level", "eligibility", "openings", "perks", "process", "contactEmail"] },
  { id: "workshop", label: "Workshops", one: "Workshop", pay: "Price (or Free)", fields: ["startDate", "endDate", "duration", "level", "certificate", "eligibility", "contactEmail"] },
  { id: "freelance", label: "Freelance", one: "Freelance gig", pay: "Budget / rate", fields: ["duration", "experience", "startDate", "department", "process", "contactEmail"] },
];

export const SOURCES = ["Unstop", "Internshala", "Company Careers Page", "LinkedIn", "Devpost", "Naukri", "Wellfound", "Dare2Compete", "Other"];
export const MODES = ["Remote", "On-site", "Hybrid", "Online"];

export const typeOf = (id) => TYPES.find((t) => t.id === id) || TYPES[0];
export const typeLabel = (id) => TYPES.find((t) => t.id === id)?.one || id;
export const payLabel = (id) => typeOf(id).pay;

const show = (k, v) => (FIELDS[k].kind === "check" ? (v ? "Yes" : "") : FIELDS[k].kind === "date" ? formatDate(v) : v);

// [label, value] pairs for the detail page
export const factsFor = (l) =>
  typeOf(l.type).fields.filter((k) => l[k]).map((k) => [FIELDS[k].label, show(k, l[k])]);

// up to 3 short facts for the card
export const highlights = (l) =>
  typeOf(l.type).fields.filter((k) => FIELDS[k].short && l[k]).slice(0, 3)
    .map((k) => (FIELDS[k].kind === "number" ? `${l[k]} openings` : l[k]));

const today = () => new Date().toLocaleDateString("en-CA");
export const isExpired = (l) => !!l.deadline && l.deadline < today();

export const daysLeft = (deadline) => {
  if (!deadline) return null;
  return Math.round((new Date(deadline + "T00:00") - new Date(today() + "T00:00")) / 86400000);
};

export function formatDate(d) {
  return d ? new Date(d + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
}

export const deadlineText = (deadline) => {
  const n = daysLeft(deadline);
  if (n === null) return "Open until filled";
  if (n < 0) return "Closed";
  if (n === 0) return "Closes today";
  if (n === 1) return "1 day left";
  return `${n} days left`;
};