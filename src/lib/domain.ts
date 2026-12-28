import type { Authority, EvidenceKind } from "./types";

/** `says` completes "The complainant alleges that ...". It never states a cause or a finding. */
export const PROBLEMS: Record<string, { label: string; says: string }> = {
  object: { label: "Something in the food", says: "there was a foreign object or insect in the food" },
  spoiled: { label: "Spoiled or smelled bad", says: "the food was spoiled or smelled bad" },
  expired: { label: "Past its date", says: "the food was sold after the date marked on it" },
  unwell: { label: "Someone felt unwell", says: "someone who ate the food felt unwell afterwards" },
  undercooked: { label: "Raw or undercooked", says: "the food was raw or undercooked" },
  dirty: { label: "Dirty place", says: "the place where the food was made or sold was dirty" },
  label: { label: "Label wrong or missing", says: "the label was wrong, misleading or missing" },
  fake: { label: "Seemed adulterated", says: "the food seemed to be adulterated" },
};

export const RELIEFS: Record<string, { label: string; says: string }> = {
  refund: { label: "My money back", says: "a refund of the amount paid" },
  replacement: { label: "A replacement", says: "a replacement" },
  written_reply: { label: "A written reply", says: "a written reply from the business" },
};

export const BOUGHT_VIA = {
  outlet: "At a restaurant or stall",
  delivery: "Through a delivery app",
  packaged: "Packed food from a shop",
} as const;

export const TOLD = {
  no: "No, not yet",
  no_reply: "Yes, they did not reply",
  refused: "Yes, they refused to help",
  offered: "Yes, they offered something",
} as const;

export const TOLD_SAYS = {
  no: null,
  no_reply: "the business was told about the problem and did not reply",
  refused: "the business was told about the problem and refused to help",
  offered: "the business was told about the problem and made an offer",
} as const;

export const EVIDENCE: Record<EvidenceKind, { label: string; hint: string }> = {
  food: { label: "The food", hint: "Show the problem close up. Include the packet and label if there is one." },
  bill: { label: "The bill", hint: "Paper bill, app order screenshot or PDF." },
  outlet: { label: "The outlet", hint: "The shop front, name board or licence on the wall." },
  other: { label: "Anything else", hint: "Chats with the business, doctor's papers, the batch number." },
};

export const REMEDIES: Record<string, string> = {
  refund: "Refund",
  replacement: "Replacement",
  written_reply: "Written reply or apology",
  action_on_outlet: "Action taken on the outlet",
  other: "Something else",
  none: "Nothing",
};

export const FIXED = {
  yes: "Yes, it was fixed",
  partly: "Partly",
  no: "No, it was closed without a fix",
  stopped: "I stopped following it up",
} as const;

export const AUTHORITIES: Record<
  Authority,
  { short: string; name: string; site: string; siteLabel: string; phone: string; idName: string; how: string[] }
> = {
  nch: {
    short: "NCH",
    name: "National Consumer Helpline",
    site: "https://consumerhelpline.gov.in/public/",
    siteLabel: "Open the NCH website",
    phone: "1915",
    idName: "Docket number",
    how: [
      "Sign up once on the NCH website and verify your email.",
      "Start a new grievance, paste this text and attach your photos.",
      "Submit it, then come back here with the docket number.",
    ],
  },
  fssai: {
    short: "FSSAI",
    name: "Food Safety and Standards Authority of India",
    site: "https://foscos.fssai.gov.in/consumergrievance/",
    siteLabel: "Open Food Safety Connect",
    phone: "1800112100",
    idName: "Complaint number",
    how: [
      "Sign in to Food Safety Connect with your phone or email and the OTP.",
      "Choose Register New Complaint, find the business, paste this text and attach your photos.",
      "Submit it, then come back here with the complaint number.",
    ],
  },
};

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

export const CONSENT_VERSION = "2026-12-28";
export const MAX_FILES = 10;
export const MAX_FILE_BYTES = 4_000_000; // Vercel rejects request bodies over 4.5 MB
