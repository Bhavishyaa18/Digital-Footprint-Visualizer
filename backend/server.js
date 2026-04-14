const express = require("express");
const cors    = require("cors");
const path    = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, ".")));

const profileDB = {
  "Social Media": {
    inferences:    ["High social engagement pattern detected","Extroverted personality profile inferred","Influencer or brand-follower behavior likely","Emotional reactivity score: HIGH"],
    ageRange:      [18, 34],
    incomeHint:    "middle",
    interests:     ["Fashion","Entertainment","Politics","Fitness"],
    exposureScore: 85,
    avgExposure:   72,
    privacy: { volume: 88, sensitivity: 72, persistence: 90, shareability: 95 },
    tips: {
      volume:       "Reduce post frequency and delete old posts using a tool like Semiphemeral.",
      sensitivity:  "Avoid posting location check-ins or life events publicly.",
      persistence:  "Use platform's 'Download and Delete' feature every 6 months.",
      shareability: "Set profile to private and disable data sharing with 3rd-party apps.",
    },
    spread: [
      { day: 0,   event: "You post, like, or comment",            actor: "you" },
      { day: 1,   event: "Platform logs interaction metadata",    actor: "platform" },
      { day: 3,   event: "Behaviour sold to ad network",          actor: "broker" },
      { day: 14,  event: "Profile merged with 40+ data sources",  actor: "broker" },
      { day: 30,  event: "Shared with 87 partner platforms",      actor: "third" },
      { day: 365, event: "Permanent behavioural record exists",   actor: "third" },
    ],
    brokers: ["Meta Audience Network","Oracle Data Cloud","Acxiom","LiveRamp"],
  },
  "Search Behavior": {
    inferences:    ["Research-oriented browsing tendency","Interest clusters: tech, news, finance","High purchase-intent signals detected","Political leaning inferrable from queries"],
    ageRange:      [24, 45],
    incomeHint:    "upper-middle",
    interests:     ["Technology","Finance","News","Science"],
    exposureScore: 78,
    avgExposure:   65,
    privacy: { volume: 75, sensitivity: 90, persistence: 85, shareability: 70 },
    tips: {
      volume:       "Use DuckDuckGo or Brave Search — they don't store query history.",
      sensitivity:  "Never search personally identifying info (medical, financial) while logged in.",
      persistence:  "Clear Google search history monthly via myactivity.google.com.",
      shareability: "Disable 'Web & App Activity' in your Google account settings.",
    },
    spread: [
      { day: 0,   event: "You enter a search query",              actor: "you" },
      { day: 0,   event: "Query logged with IP and timestamp",    actor: "platform" },
      { day: 7,   event: "Intent profile updated in real-time",   actor: "platform" },
      { day: 14,  event: "Sold to search advertising networks",   actor: "broker" },
      { day: 60,  event: "Used to build long-term interest graph",actor: "broker" },
      { day: 365, event: "Stored indefinitely unless deleted",    actor: "third" },
    ],
    brokers: ["Google Ads","Bing Ads","Experian","Nielsen"],
  },
  "Online Shopping": {
    inferences:    ["Consumer profile: frequent impulse buyer","Price-sensitive purchase patterns inferred","Brand loyalty index: MODERATE","Household income bracket inferrable"],
    ageRange:      [28, 50],
    incomeHint:    "high",
    interests:     ["Retail","Deals","Home Decor","Electronics"],
    exposureScore: 80,
    avgExposure:   68,
    privacy: { volume: 70, sensitivity: 80, persistence: 75, shareability: 88 },
    tips: {
      volume:       "Use virtual card numbers (Privacy.com) for online purchases.",
      sensitivity:  "Avoid storing payment info on retail sites — retype each time.",
      persistence:  "Request account deletion from retailers you no longer use.",
      shareability: "Opt out of marketing at checkout — uncheck pre-ticked consent boxes.",
    },
    spread: [
      { day: 0,   event: "You browse or purchase a product",       actor: "you" },
      { day: 1,   event: "Purchase pattern added to consumer DB",  actor: "platform" },
      { day: 7,   event: "Retailer sells data to data broker",     actor: "broker" },
      { day: 21,  event: "Income bracket and lifestyle inferred",  actor: "broker" },
      { day: 45,  event: "Targeted across 200+ ad networks",       actor: "third" },
      { day: 365, event: "Financial behaviour profile permanent",  actor: "third" },
    ],
    brokers: ["Epsilon","TransUnion","Mastercard Data","Criteo"],
  },
  "Content Consumption": {
    inferences:    ["Long-form content preference detected","Engagement peak: evenings and weekends","Genre interests: drama, documentary, gaming","Attention span profile: SHORT-BURST"],
    ageRange:      [16, 38],
    incomeHint:    "middle",
    interests:     ["Gaming","Movies","Music","Sports"],
    exposureScore: 70,
    avgExposure:   60,
    privacy: { volume: 65, sensitivity: 60, persistence: 70, shareability: 75 },
    tips: {
      volume:       "Watch content in browser private mode — streaming apps track every second.",
      sensitivity:  "Avoid linking streaming accounts to social media logins.",
      persistence:  "Clear watch history on YouTube and Netflix every 3 months.",
      shareability: "Revoke 3rd-party app access to your streaming accounts.",
    },
    spread: [
      { day: 0,   event: "You watch, pause or skip content",      actor: "you" },
      { day: 1,   event: "Engagement data logged per second",     actor: "platform" },
      { day: 10,  event: "Psychographic profile updated",         actor: "platform" },
      { day: 30,  event: "Sold to entertainment ad networks",     actor: "broker" },
      { day: 90,  event: "Cross-referenced with purchase data",   actor: "third" },
      { day: 365, event: "Personality model permanently stored",  actor: "third" },
    ],
    brokers: ["Nielsen","Comscore","Roku Data","Amazon DSP"],
  },
  "Browsing": {
    inferences:    ["High digital dependency index","Multi-tab power-browsing behavior","Ad exposure frequency: VERY HIGH","Cookie tracking profile: EXTENSIVE"],
    ageRange:      [20, 42],
    incomeHint:    "middle",
    interests:     ["News","Blogs","Research","Shopping"],
    exposureScore: 88,
    avgExposure:   74,
    privacy: { volume: 92, sensitivity: 65, persistence: 88, shareability: 94 },
    tips: {
      volume:       "Install uBlock Origin — blocks most tracking scripts at the source.",
      sensitivity:  "Use Firefox with Enhanced Tracking Protection set to Strict.",
      persistence:  "Enable 'Delete cookies on close' in browser privacy settings.",
      shareability: "Disable third-party cookies entirely in browser settings.",
    },
    spread: [
      { day: 0,   event: "You visit any website",                 actor: "you" },
      { day: 0,   event: "3rd-party cookies set immediately",     actor: "platform" },
      { day: 1,   event: "Visit pattern sold to ad exchanges",    actor: "broker" },
      { day: 7,   event: "Cross-site profile assembled",          actor: "broker" },
      { day: 30,  event: "Shared with 400+ ad tech companies",    actor: "third" },
      { day: 365, event: "Browsing identity sold indefinitely",   actor: "third" },
    ],
    brokers: ["DoubleClick","Trade Desk","AppNexus","Lotame"],
  },
  "Location Services": {
    inferences:    ["Movement pattern tracking enabled","Home & work location inferrable","Retail visit frequency tracked","Physical-world data exposure: CRITICAL"],
    ageRange:      [22, 45],
    incomeHint:    "upper-middle",
    interests:     ["Travel","Local Dining","Fitness","Events"],
    exposureScore: 92,
    avgExposure:   58,
    privacy: { volume: 95, sensitivity: 98, persistence: 92, shareability: 90 },
    tips: {
      volume:       "Set all apps to 'Ask Every Time' for location instead of 'Always'.",
      sensitivity:  "Disable precise location — use approximate location (city level) only.",
      persistence:  "Delete location history from Google Maps via Timeline settings.",
      shareability: "Turn off 'Improve Maps' and 'Share location' in your phone settings.",
    },
    spread: [
      { day: 0,   event: "Your device pings GPS",                 actor: "you" },
      { day: 0,   event: "Coordinates logged with timestamp",     actor: "platform" },
      { day: 1,   event: "Home & work addresses inferred",        actor: "platform" },
      { day: 7,   event: "Movement sold to location data broker", actor: "broker" },
      { day: 14,  event: "Physical visits matched to purchases",  actor: "broker" },
      { day: 365, event: "Full movement history permanently held",actor: "third" },
    ],
    brokers: ["SafeGraph","Veraset","Foursquare","X-Mode"],
  },
  "Health Apps": {
    inferences: ["Biometric data profile created","Sleep and stress patterns logged","Menstrual or fertility data inferred","Insurance risk score calculable from data"],
    ageRange: [20, 45], incomeHint: "upper-middle",
    interests: ["Fitness","Wellness","Nutrition","Mental Health"],
    exposureScore: 94, avgExposure: 40,
    privacy: { volume: 80, sensitivity: 99, persistence: 95, shareability: 82 },
    tips: {
      volume: "Use a dedicated offline fitness tracker instead of cloud-connected apps.",
      sensitivity: "Never grant health apps access to contacts or location.",
      persistence: "Export and delete health data from apps annually.",
      shareability: "Read the privacy policy — many sell data to insurance companies.",
    },
    spread: [
      { day: 0,   event: "You log a workout or health metric",     actor: "you" },
      { day: 1,   event: "Biometric baseline profile created",     actor: "platform" },
      { day: 7,   event: "Health trends sold to wellness brands",  actor: "broker" },
      { day: 30,  event: "Insurance risk score updated",           actor: "broker" },
      { day: 90,  event: "Shared with pharmaceutical advertisers", actor: "third" },
      { day: 365, event: "Permanent medical inference profile",    actor: "third" },
    ],
    brokers: ["Optum","IQVIA","Sharecare","PatientsLikeMe"],
    mapCountries: ["USA","IRL","DEU","IND"],
  },
  "Banking": {
    inferences: ["Income level precisely determined","Spending habits fully categorised","Creditworthiness score inferred","Life events (pregnancy, divorce) detectable from transactions"],
    ageRange: [25, 55], incomeHint: "high",
    interests: ["Personal Finance","Investment","Real Estate","Travel"],
    exposureScore: 91, avgExposure: 35,
    privacy: { volume: 85, sensitivity: 98, persistence: 92, shareability: 78 },
    tips: {
      volume: "Use a separate card for online purchases to limit transaction data.",
      sensitivity: "Opt out of your bank's data sharing with affiliates in app settings.",
      persistence: "Request your financial data profile from credit bureaus annually.",
      shareability: "Avoid linking your bank to 3rd-party budgeting apps unless necessary.",
    },
    spread: [
      { day: 0,   event: "You make a transaction",                  actor: "you" },
      { day: 0,   event: "Transaction metadata logged instantly",   actor: "platform" },
      { day: 3,   event: "Spending category profile updated",       actor: "platform" },
      { day: 14,  event: "Sold to credit scoring agencies",         actor: "broker" },
      { day: 30,  event: "Life event inference sold to marketers",  actor: "broker" },
      { day: 365, event: "Full financial history permanently held", actor: "third" },
    ],
    brokers: ["Experian","Equifax","TransUnion","Mastercard Data"],
    mapCountries: ["USA","GBR","DEU","SGP","AUS"],
  },
  "Voice Assistants": {
    inferences: ["Home address and routine inferred","Voice biometric profile created","Household composition detectable","Purchase intent signals captured from commands"],
    ageRange: [22, 50], incomeHint: "upper-middle",
    interests: ["Smart Home","Music","Productivity","Shopping"],
    exposureScore: 88, avgExposure: 45,
    privacy: { volume: 78, sensitivity: 92, persistence: 88, shareability: 85 },
    tips: {
      volume: "Use the mute button on your device when not actively using it.",
      sensitivity: "Delete your voice history monthly in your assistant's privacy settings.",
      persistence: "Disable 'improve voice services' — this stops human review of recordings.",
      shareability: "Don't link your assistant to banking or health apps.",
    },
    spread: [
      { day: 0,   event: "You speak a command",                    actor: "you" },
      { day: 0,   event: "Audio clip uploaded to cloud servers",   actor: "platform" },
      { day: 1,   event: "Voice biometric profile updated",        actor: "platform" },
      { day: 14,  event: "Routine and preference data packaged",   actor: "broker" },
      { day: 30,  event: "Sold to smart home advertisers",         actor: "third" },
      { day: 365, event: "Voice identity profile permanently held",actor: "third" },
    ],
    brokers: ["Amazon Advertising","Apple SKAdNetwork","Google Ads","Nuance"],
    mapCountries: ["USA","IRL","GBR","CAN","AUS"],
  },
  "Smart TV": {
    inferences: ["Viewing schedule and habits fully mapped","Household size estimable from co-viewing","ACR fingerprints every frame you watch","Political and social interests inferred from content"],
    ageRange: [18, 65], incomeHint: "middle",
    interests: ["Movies","Sports","News","Gaming"],
    exposureScore: 76, avgExposure: 55,
    privacy: { volume: 72, sensitivity: 65, persistence: 80, shareability: 88 },
    tips: {
      volume: "Disable ACR (Automatic Content Recognition) in your TV's privacy settings.",
      sensitivity: "Don't sign into streaming apps on your smart TV — use a separate device.",
      persistence: "Factory reset your smart TV and set up without an account.",
      shareability: "Block your TV's internet access when not streaming using router settings.",
    },
    spread: [
      { day: 0,   event: "You turn on your TV",                    actor: "you" },
      { day: 0,   event: "ACR scans and identifies every scene",   actor: "platform" },
      { day: 3,   event: "Viewing profile sold to ad networks",    actor: "broker" },
      { day: 14,  event: "Cross-referenced with purchase data",    actor: "broker" },
      { day: 60,  event: "Household profile sold to 50+ partners", actor: "third" },
      { day: 365, event: "Full viewing history permanently logged",actor: "third" },
    ],
    brokers: ["Samba TV","Vizio Inscape","LG Ads","Samsung Ads"],
    mapCountries: ["USA","KOR","JPN","GBR"],
  },
  "Gaming": {
    inferences: ["Reaction time and cognitive patterns logged","In-game spending habits profiled","Social network graph from friend list","Age and risk tolerance inferred from game choices"],
    ageRange: [14, 35], incomeHint: "middle",
    interests: ["Gaming","Esports","Tech","Anime"],
    exposureScore: 72, avgExposure: 58,
    privacy: { volume: 68, sensitivity: 62, persistence: 75, shareability: 80 },
    tips: {
      volume: "Use a separate email address for gaming accounts.",
      sensitivity: "Disable cross-game data sharing in platform privacy settings.",
      persistence: "Review and delete your gameplay history periodically.",
      shareability: "Don't link gaming accounts to social media profiles.",
    },
    spread: [
      { day: 0,   event: "You play a game session",                 actor: "you" },
      { day: 1,   event: "Gameplay telemetry logged per second",    actor: "platform" },
      { day: 7,   event: "Behaviour profile sold to game publishers",actor: "broker" },
      { day: 21,  event: "Spending likelihood score calculated",     actor: "broker" },
      { day: 60,  event: "Cross-platform identity assembled",        actor: "third" },
      { day: 365, event: "Gaming identity permanently profiled",     actor: "third" },
    ],
    brokers: ["Unity Ads","ironSource","AppLovin","Verizon Media"],
    mapCountries: ["USA","CHN","KOR","SWE","IRL"],
  },
};

const incomeMap = {
  "middle":       { label: "$35,000 – $65,000",  confidence: 62 },
  "upper-middle": { label: "$65,000 – $110,000", confidence: 71 },
  "high":         { label: "$90,000 – $150,000+",confidence: 58 },
};

const riskLevels = [
  { max: 20,  label: "MINIMAL",  color: "#00FF8C" },
  { max: 40,  label: "LOW",      color: "#AAFF44" },
  { max: 60,  label: "MODERATE", color: "#FFD700" },
  { max: 80,  label: "HIGH",     color: "#FF8C00" },
  { max: 100, label: "CRITICAL", color: "#FF3860" },
];

const archetypes = {
  teen: {
    label: "Teen (16–22)",
    baseScore: 72,
    vulnerabilities: ["Unaware of data collection","High social media usage","Parental data often linked","Targeted by predatory advertising"],
    topRisks: ["Social Media","Gaming","Content Consumption"],
  },
  adult: {
    label: "Adult (23–45)",
    baseScore: 58,
    vulnerabilities: ["Banking and financial data exposed","Location data from commuting","Work email cross-references","Shopping profiles highly detailed"],
    topRisks: ["Banking","Location Services","Online Shopping"],
  },
  senior: {
    label: "Senior (55+)",
    baseScore: 65,
    vulnerabilities: ["Less aware of privacy settings","Health data highly valuable","Targeted by insurance algorithms","Family relationship data exposed"],
    topRisks: ["Health Apps","Banking","Smart TV"],
  },
};

const countryDB = {
  USA: { name: "United States", law: "partial", lawName: "CCPA (California only)", x: 180, y: 165, color: "#FFD700" },
  GBR: { name: "United Kingdom", law: "strong",  lawName: "UK GDPR",              x: 430, y: 128, color: "#00FF8C" },
  DEU: { name: "Germany",        law: "strong",  lawName: "GDPR",                 x: 455, y: 130, color: "#00FF8C" },
  IRL: { name: "Ireland",        law: "strong",  lawName: "GDPR",                 x: 420, y: 128, color: "#00FF8C" },
  CHN: { name: "China",          law: "none",    lawName: "PIPL (state access)",  x: 680, y: 158, color: "#FF3860" },
  RUS: { name: "Russia",         law: "none",    lawName: "Federal Law 152-FZ",   x: 570, y: 118, color: "#FF3860" },
  IND: { name: "India",          law: "partial", lawName: "DPDP Act 2023",        x: 620, y: 190, color: "#FFD700" },
  SGP: { name: "Singapore",      law: "partial", lawName: "PDPA",                 x: 690, y: 215, color: "#FFD700" },
  AUS: { name: "Australia",      law: "partial", lawName: "Privacy Act 1988",     x: 730, y: 290, color: "#FFD700" },
  CAN: { name: "Canada",         law: "strong",  lawName: "PIPEDA",               x: 160, y: 130, color: "#00FF8C" },
  BRA: { name: "Brazil",         law: "partial", lawName: "LGPD",                 x: 260, y: 255, color: "#FFD700" },
  KOR: { name: "South Korea",    law: "strong",  lawName: "PIPA",                 x: 715, y: 160, color: "#00FF8C" },
  JPN: { name: "Japan",          law: "strong",  lawName: "APPI",                 x: 730, y: 165, color: "#00FF8C" },
  SWE: { name: "Sweden",         law: "strong",  lawName: "GDPR",                 x: 463, y: 110, color: "#00FF8C" },
};

app.post("/api/analyze", (req, res) => {
  const { activities = [], userName = "UNKNOWN" } = req.body;
  if (!activities.length) return res.status(400).json({ error: "No activities" });

  const profiles     = activities.map((a) => profileDB[a]).filter(Boolean);
  const aiInferences = profiles.flatMap((p) => p.inferences);
  const allInterests = [...new Set(profiles.flatMap((p) => p.interests))].slice(0, 8);

  const ageMin = Math.round(profiles.reduce((s, p) => s + p.ageRange[0], 0) / profiles.length);
  const ageMax = Math.round(profiles.reduce((s, p) => s + p.ageRange[1], 0) / profiles.length);

  const incomeVotes = profiles.map((p) => p.incomeHint);
  const incomeKey   = incomeVotes.sort((a, b) =>
    incomeVotes.filter(v => v === b).length - incomeVotes.filter(v => v === a).length
  )[0];

  const score = Math.min(100, Math.round((activities.length / 11) * 100));
  const risk  = riskLevels.find((r) => score <= r.max) || riskLevels[4];

  const dims = ["volume","sensitivity","persistence","shareability"];
  const privacyDimensions = dims.map((dim) => {
    const avg   = Math.round(profiles.reduce((s, p) => s + (p.privacy[dim] || 50), 0) / profiles.length);
    const worst = profiles.reduce((a, b) => (b.privacy[dim] || 0) > (a.privacy[dim] || 0) ? b : a);
    return { dim, score: avg, tip: worst.tips[dim] };
  });

  const actionPlan = activities.flatMap((a) => {
    const p = profileDB[a];
    return p ? Object.values(p.tips) : [];
  }).filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 8);

  const spreadData = activities.map((a) => ({
    activity: a,
    events:   profileDB[a]?.spread  || [],
    brokers:  profileDB[a]?.brokers || [],
  }));

  // Map data — collect all countries data flows to
  const allCountryCodes = [...new Set(profiles.flatMap((p) => p.mapCountries || ["USA"]))];
  const mapData = allCountryCodes.map((code) => {
    const country   = countryDB[code];
    const activitiesGoingHere = activities.filter((a) => profileDB[a]?.mapCountries?.includes(code));
    const brokersHere = [...new Set(activitiesGoingHere.flatMap((a) => profileDB[a]?.brokers || []))];
    return { code, ...country, activities: activitiesGoingHere, brokers: brokersHere };
  });

  // Archetype comparison
  const archetypeComparison = Object.entries(archetypes).map(([key, arch]) => ({
    key,
    label:           arch.label,
    score:           arch.baseScore,
    userScore:       score,
    vulnerabilities: arch.vulnerabilities,
    topRisks:        arch.topRisks,
  }));

  const tags = [];
  if (activities.includes("Social Media"))        tags.push("SOCIAL_BUTTERFLY");
  if (activities.includes("Search Behavior"))     tags.push("INFO_SEEKER");
  if (activities.includes("Online Shopping"))     tags.push("CONSUMER");
  if (activities.includes("Content Consumption")) tags.push("CONTENT_ADDICT");
  if (activities.includes("Browsing"))            tags.push("NET_DWELLER");
  if (activities.includes("Location Services"))   tags.push("GEO_TRACKED");
  if (activities.includes("Health Apps"))         tags.push("BIO_EXPOSED");
  if (activities.includes("Banking"))             tags.push("FIN_TRACKED");
  if (activities.includes("Voice Assistants"))    tags.push("VOICE_LOGGED");
  if (activities.includes("Smart TV"))            tags.push("ACR_WATCHED");
  if (activities.includes("Gaming"))              tags.push("GAME_PROFILED");

  res.json({
    userName, activities, aiInferences, score,
    riskLabel: risk.label, riskColor: risk.color,
    ageRange: `${ageMin}–${ageMax}`,
    income: incomeMap[incomeKey],
    interests: allInterests,
    comparisonData: activities.map((a) => ({ activity: a, you: profileDB[a]?.exposureScore || 50, avg: profileDB[a]?.avgExposure || 50 })),
    personalityTags: tags,
    dataPoints:  activities.length * 14,
    brokerCount: Math.floor(activities.length * 8.3),
    privacyDimensions, actionPlan, spreadData,
    mapData, archetypeComparison,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('Server running on port ${PORT}');
});
app.get("/test", (req, res) => {
  res.send("Server is working");
});
