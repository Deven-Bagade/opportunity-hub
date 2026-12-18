import fs from "fs";
import path from "path";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import serviceAccount from "./serviceAccountKey.json" with { type: "json" };

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();
const COLLECTION_NAME = "listings";

// Helper matching src/lib/constants.js & src/components/ListingCard.jsx
const mk = (
  title,
  company,
  type,            // "job" | "internship" | "hackathon" | "competition" | "scholarship" | "fellowship" | "workshop" | "freelance"
  source,          // "Unstop" | "Internshala" | "Company Careers Page" | "Naukri" | "Wellfound" | ...
  location,
  mode,            // "Remote" | "On-site" | "Hybrid" | "Online"
  pay,
  postedDate,
  deadline,
  applyUrl,
  description,
  extra = {}
) => ({
  title,
  company,
  type,
  source,
  location,
  mode,
  pay,
  postedDate,
  deadline,
  applyUrl,
  description,
  status: "active",
  isFeatured: false,
  ...extra,
});

const opportunities = [
  // 1. UNSTOP
  mk("Front End Developer Internship", "PrepLinc AI", "internship", "Unstop", "Pan India", "Remote", "₹16,000 – ₹28,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Build responsive frontend interfaces for an AI platform.", {
    employment: "Full-time", duration: "3–6 months", qualification: "Freshers / Students", skills: ["React", "JavaScript", "HTML", "CSS"], isFeatured: true,
  }),
  mk("Strategy & Operations Internship", "Shivalik Developers Pvt Ltd", "internship", "Unstop", "Ahmedabad", "On-site", "₹15,000 – ₹25,000 /month", "2026-12-17", "2026-12-28", "https://unstop.com/internship", "Support core business strategy and operational workflows.", {
    employment: "Full-time", duration: "3 months", qualification: "0–1 Year / Graduates", skills: ["Strategy", "Operations", "Excel"],
  }),
  mk("Business Development Executive Internship", "MocDoc", "internship", "Unstop", "Chennai", "On-site", "₹15,000 – ₹20,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Drive client outreach and healthcare SaaS demos.", {
    employment: "Full-time", duration: "3–6 months", qualification: "Freshers", skills: ["B2B Sales", "SaaS", "Communication"],
  }),
  mk("Content Creation Internship", "Doodhvale Farms", "internship", "Unstop", "Gurgaon", "On-site", "₹15,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Create brand and digital marketing content for D2C channels.", {
    employment: "Full-time", duration: "3 months", qualification: "Freshers", skills: ["Content Creation", "Copywriting", "Social Media"],
  }),
  mk("R&D and Medical Writing Internship", "Acires Labs", "internship", "Unstop", "Delhi", "On-site", "₹15,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Assist with clinical R&D documentation and medical writing.", {
    employment: "Full-time", duration: "3–6 months", qualification: "Freshers / Life Sciences", skills: ["Research", "Medical Writing", "Documentation"],
  }),
  mk("Developer Internship", "Ideas Cloud LLP", "internship", "Unstop", "Ghaziabad", "On-site", "₹5,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Assist engineering team with web and cloud feature development.", {
    employment: "Full-time", duration: "3 months", qualification: "Freshers", skills: ["Web Development", "Programming", "Git"],
  }),
  mk("Human Resources Internship", "Mosaic Wellness Pvt Ltd", "internship", "Unstop", "Thane", "On-site", "₹30,000 – ₹35,000 /month", "2026-12-07", "2026-12-26", "https://unstop.com/internship/internship-in-dombivli", "Support hiring pipelines and people operations.", {
    employment: "Contract", duration: "3–6 months", qualification: "Freshers", skills: ["HR", "Talent Acquisition", "Operations"], isFeatured: true,
  }),
  mk("GTM Engineer Internship", "WEVSOCIAL", "internship", "Unstop", "Pan India", "Remote", "₹10,000 – ₹14,000 /month", "2026-12-07", "2026-12-26", "https://unstop.com/internship/internship-in-dombivli", "Build outbound automation and growth engineering workflows.", {
    employment: "Full-time", duration: "3 months", qualification: "Freshers", skills: ["GTM", "Automation", "CRM", "Growth"],
  }),
  mk("Business Development Executive", "Wayeva Innovations Pvt Ltd", "job", "Unstop", "Bangalore", "On-site", "₹17,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Manage inbound/outbound B2B client acquisition.", {
    employment: "Full-time", experience: "Fresher", qualification: "Any Graduate", skills: ["Sales", "Lead Generation", "Negotiation"],
  }),
  mk("Business Development Executive", "Luvetha Tech Solutions Pvt Ltd", "job", "Unstop", "Pan India", "Remote", "₹5,000 – ₹10,000 /month", "2026-12-17", "2026-12-29", "https://unstop.com/internship", "Remote business development and client onboarding.", {
    employment: "Full-time", experience: "Fresher", qualification: "Any Graduate", skills: ["Business Development", "Client Outreach"],
  }),
  mk("Tata Crucible Business Quiz 2026", "Tata Group", "competition", "Unstop", "Online", "Online", "Cash Prizes & Trophies", "2026-11-24", "2026-12-31", "https://unstop.com/internship", "India's premier national business quiz by Tata Group.", {
    teamSize: "1 (Individual)", level: "College", fee: "Free", eligibility: "College Students", certificate: true, isFeatured: true,
  }),
  mk("Campus Contenders 2026", "PwC India", "competition", "Unstop", "Online", "Online", "Prizes & Mentorship", "2026-12-09", "2026-12-22", "https://unstop.com/internship", "National management case challenge hosted by PwC India.", {
    teamSize: "4", level: "Postgraduate", fee: "Free", eligibility: "Postgraduate / MBA Students", certificate: true, isFeatured: true,
  }),
  mk("ATLAS Hackathon 2026: Prompt to Product", "ATLAS SkillTech University", "hackathon", "Unstop", "Online", "Online", "Prizes & Certificates", "2026-11-23", "2026-12-22", "https://unstop.com/internship", "Turn AI prompts into working product prototypes.", {
    teamSize: "1–3", fee: "Free", themes: "Generative AI, Prompt Engineering, Prototyping", eligibility: "School & College Students", certificate: true,
  }),
  mk("Mondelēz Maestros 2026 - Commercial Track", "Mondelēz International", "competition", "Unstop", "Online", "Online", "PPIs & Cash Prizes", "2026-11-17", "2026-12-22", "https://unstop.com/internship/internship-in-dombivli", "Solve real-world FMCG commercial challenges for PPIs.", {
    teamSize: "3", level: "Postgraduate", fee: "Free", eligibility: "Postgraduate / MBA Students", certificate: true, isFeatured: true,
  }),

  // 2. NAUKRI
  mk("Associate Software Engineer - AI/ML", "DHL Supply Chain", "job", "Naukri", "Chennai", "On-site", "MNC Standard", "2026-12-17", "2027-01-15", "https://www.naukri.com/software-fresher-jobs", "Build scalable ML solutions and data pipelines for logistics.", {
    employment: "Full-time", experience: "0–1 years", department: "AI / ML", qualification: "B.Tech / B.E. / MCA", skills: ["Python", "Machine Learning", "Data Pipeline"], isFeatured: true,
  }),
  mk("Full Stack Software Engineer (AI/ML)", "Nexgile Technologies", "job", "Naukri", "Hyderabad (Madhapur)", "On-site", "₹3 LPA", "2026-12-14", "2027-01-10", "https://www.naukri.com/software-fresher-jobs", "Develop full-stack web apps with AI/ML integration.", {
    employment: "Full-time", experience: "0–1 years", department: "Engineering", qualification: "B.Tech / Any Graduate", skills: ["Python", "Full Stack", "AI"],
  }),
  mk("Software Testing - Freshers", "Reizend IT Consultants", "job", "Naukri", "Thiruvananthapuram", "On-site", "₹4 – ₹6 LPA", "2026-12-15", "2027-01-15", "https://www.naukri.com/software-fresher-jobs", "Design and execute manual and automated QA suites.", {
    employment: "Full-time", experience: "Fresher", department: "QA & Testing", qualification: "Recent Graduates", skills: ["QA Testing", "Selenium", "Manual Testing"],
  }),
  mk("Software Testing - Freshers", "Smarthms Solutions", "job", "Naukri", "Thiruvananthapuram", "On-site", "₹4 – ₹6 LPA", "2026-12-16", "2027-01-15", "https://www.naukri.com/software-fresher-jobs", "End-to-end software quality assurance for web products.", {
    employment: "Full-time", experience: "Fresher", department: "QA & Testing", qualification: "Freshers", skills: ["Quality Assurance", "Test Engineering", "Automation"],
  }),
  mk("Software Engineer (Fresher)", "TVM Infotech Pvt Ltd", "job", "Naukri", "Chennai", "On-site", "₹1.5 – ₹2.5 LPA", "2026-12-13", "2027-01-10", "https://www.naukri.com/software-fresher-jobs", "Full-stack Java/Angular development for enterprise apps.", {
    employment: "Full-time", experience: "Fresher", department: "Engineering", qualification: "B.Tech / BCA / MCA", skills: ["Angular", "Spring Boot", "MySQL", "REST API"],
  }),
  mk("Software Developer - Python/Java/.NET", "MI Infotech", "job", "Naukri", "Chennai", "On-site", "₹4 – ₹9 LPA", "2026-12-18", "2026-12-23", "https://www.naukri.com/software-fresher-jobs", "Walk-in drive (18–23 Dec) for backend and full-stack developers.", {
    employment: "Full-time", experience: "Fresher", department: "Engineering", qualification: "Freshers / Walk-in", skills: ["Python", "Java", ".NET", "SQL"],
  }),
  mk("Associate Software Engineer", "NIIT Learning Systems", "job", "Naukri", "Gurugram", "Hybrid", "₹2 LPA", "2026-12-12", "2027-01-10", "https://www.naukri.com/software-fresher-jobs", "Build learning platform applications and AI features.", {
    employment: "Full-time", experience: "Fresher", department: "Engineering", qualification: "Freshers", skills: ["Python", "React.js", "Java", "HTML"],
  }),
  mk("Apprentice - Associate Software Engineer", "Red Hat", "fellowship", "Naukri", "Pune", "Hybrid", "Competitive", "2026-12-16", "2027-01-20", "https://www.naukri.com/software-fresher-jobs", "Enterprise open-source software engineering apprenticeship.", {
    duration: "12 months", level: "Undergraduate", eligibility: "Freshers / Graduates", skills: ["Linux", "Open Source", "Python", "Git"], isFeatured: true,
  }),
  mk("Associate Software Engineer Trainee", "Baryons Software Solutions", "internship", "Naukri", "Bengaluru", "On-site", "Unpaid / Training", "2026-12-15", "2027-01-15", "https://www.naukri.com/software-jobs", "Hands-on trainee internship starting in 1–3 months.", {
    employment: "Full-time", duration: "3 months", qualification: "Freshers", skills: ["Software Development", "Programming"],
  }),
  mk("IT Support Intern (Fresher)", "Maxwell Energy System", "internship", "Naukri", "Bengaluru", "On-site", "Unpaid", "2026-12-14", "2027-01-10", "https://www.naukri.com/it-fresher-jobs", "3-month IT infrastructure and desktop support internship.", {
    employment: "Full-time", duration: "3 months", qualification: "Freshers", skills: ["IT Support", "Hardware", "Troubleshooting"],
  }),

  // 3. WELLFOUND
  mk("Full Stack Software Engineer Intern", "Gridbricks", "internship", "Wellfound", "Bangalore / Remote", "Remote", "₹3.6L – ₹6L PA", "2026-11-28", "2027-01-15", "https://wellfound.com/jobs/4866665-full-stack-software-engineer-clone", "Build 0-to-1 AI energy modeling interfaces and async Python backends.", {
    employment: "Full-time", duration: "6 months", qualification: "No experience required", ppo: true, skills: ["React.js", "Python", "FastAPI", "LLM APIs"], isFeatured: true,
  }),
  mk("Part-time Consultant — Data Centre Power", "Gridbricks", "job", "Wellfound", "India (Remote)", "Remote", "Competitive", "2026-11-28", "2027-01-15", "https://wellfound.com/jobs/4866665-full-stack-software-engineer-clone", "Advise on data centre power procurement strategies in India.", {
    employment: "Part-time", experience: "3–5 years", department: "Energy / Consulting", qualification: "Domain Experience", skills: ["Power Procurement", "Energy Modeling"],
  }),

  // 4. INTERNSHALA
  mk("NICSI Paid Government Tech Internship", "NICSI (MeitY)", "internship", "Internshala", "New Delhi", "On-site", "Paid (Govt Norms)", "2026-11-20", "2026-12-20", "https://internshala.com/competitions/nicsi-internship-scheme/", "Work on national e-Governance and Digital Public Infrastructure.", {
    employment: "Full-time", duration: "6 months", qualification: "B.Tech / M.Tech / MCA / M.Sc", skills: ["AI", "Cyber Security", "Data Science", "Cloud"], isFeatured: true,
  }),
  mk("Market Research Internship", "Infinity Learn", "internship", "Internshala", "Patna", "On-site", "₹20,000 – ₹35,000 /month", "2026-12-10", "2026-12-31", "https://internshala.com/internships", "Conduct edtech market research and competitor benchmarking.", {
    employment: "Full-time", duration: "3 months", qualification: "Students / Freshers", skills: ["Market Research", "Data Analysis", "Excel"],
  }),
  mk("Abhijit Sen Rural Internship Program 2027", "National Foundation for India", "fellowship", "Internshala", "Delhi + Rural India", "Hybrid", "₹20,000 + Travel/Stay", "2026-12-01", "2026-12-31", "https://internshala.com/competitions/abhijit-sen-rural-internship-program/", "50-day rural fieldwork and academic mentorship program.", {
    duration: "50 days", level: "College", eligibility: "UG & PG Students", skills: ["Field Research", "Policy Analysis", "Writing"], isFeatured: true,
  }),
  mk("NeGD Technical Internship Program", "National e-Governance Division", "fellowship", "Internshala", "New Delhi / Noida", "On-site", "₹20,000 /month", "2026-12-01", "2027-01-15", "https://internshala.com/blog/technical-internship-negd-summer-program/", "Contribute to Digital India initiatives across AI and Cloud.", {
    duration: "6 months", level: "Undergraduate", eligibility: "2025/2026/2027 Engg (75%+)", skills: ["Java", "Python", "Node.js", "AI/ML", "DevOps"], isFeatured: true,
  }),

  // 5. COMPANY CAREERS PAGES
  mk("Global University Internship", "Microsoft", "internship", "Company Careers Page", "Bengaluru / Hyderabad / Noida", "Hybrid", "Competitive", "2026-12-15", "2027-01-31", "https://careers.microsoft.com/students/", "Work directly with Microsoft engineering and product teams.", {
    employment: "Full-time", duration: "8–12 weeks", qualification: "Current UG/PG/PhD Students", ppo: true, skills: ["DSA", "C++", "Java", "Python", "Cloud"], isFeatured: true,
  }),
  mk("Principal Software Engineer", "Microsoft", "job", "Company Careers Page", "Bengaluru", "Remote", "Executive Band", "2026-12-16", "2027-01-31", "https://careers.microsoft.com/v2/global/en/locations/bengaluru.html", "Lead architecture for cloud-scale Microsoft services.", {
    employment: "Full-time", experience: "5+ years", department: "Cloud Engineering", qualification: "Experienced Engineers", skills: ["System Design", "Distributed Systems", "Cloud"], isFeatured: true,
  }),
  mk("Explore Microsoft Program", "Microsoft", "fellowship", "Company Careers Page", "Global / Redmond", "On-site", "Paid Summer Program", "2026-12-15", "2027-02-01", "https://careers.microsoft.com/v2/global/en/exploremicrosoft", "Pod-based summer engineering program for early-year students.", {
    duration: "12 weeks", level: "Undergraduate", eligibility: "1st & 2nd Year Students", skills: ["Software Engineering", "Product Management"], isFeatured: true,
  }),
  mk("Microsoft Discovery Program", "Microsoft", "fellowship", "Company Careers Page", "Redmond / Atlanta", "On-site", "Paid 4-Week Program", "2026-12-15", "2027-02-28", "https://careers.microsoft.com/v2/global/en/discoveryprogram", "Four-week mentorship and hands-on tech project program.", {
    duration: "4 weeks", level: "Undergraduate", eligibility: "Rising 1st-Year Students", skills: ["Programming Basics", "Problem Solving"],
  }),
];

const extraPath = path.join(import.meta.dirname, "extraListings.json");
if (fs.existsSync(extraPath)) {
  const extra = JSON.parse(fs.readFileSync(extraPath, "utf8"));
  opportunities.push(...extra);
}

async function clearCollection() {
  const snapshot = await db.collection(COLLECTION_NAME).get();
  if (snapshot.empty) return;
  const docs = snapshot.docs;
  for (let i = 0; i < docs.length; i += 400) {
    const batch = db.batch();
    docs.slice(i, i + 400).forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }
  console.log(`Cleared ${docs.length} old listings.`);
}

async function uploadInBatches(items, chunkSize = 400) {
  const colRef = db.collection(COLLECTION_NAME);
  let uploaded = 0;
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    const batch = db.batch();
    chunk.forEach((item) => {
      const docRef = colRef.doc();
      batch.set(docRef, {
        ...item,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
    await batch.commit();
    uploaded += chunk.length;
    console.log(`Uploaded ${uploaded}/${items.length} listings...`);
  }
}

clearCollection()
  .then(() => uploadInBatches(opportunities))
  .then(() => {
    console.log("All listings uploaded successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Upload failed:", err);
    process.exit(1);
  });
