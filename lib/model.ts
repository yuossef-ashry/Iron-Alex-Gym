export type Lang = "ar" | "en";
export type Localized = Record<Lang, string>;
export type BranchId = "smouha" | "mandara";

export const days = [
  "saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday",
] as const;
export type Day = (typeof days)[number];

export type Gym = {
  name: Localized;
  tagline: Localized;
  about: Localized;
  founded: number;
  phones: string[];
  whatsapp: string;
  email: string;
  socialLinks: { label: Localized; url: string }[];
  ui: Record<string, Localized>;
};

export type Branch = {
  id: BranchId;
  name: Localized;
  address: Localized;
  hours: Localized;
  phone: string;
  whatsapp: string;
  features: Localized[];
  notes: Localized[];
  mapsUrl: string;
  mapQuery?: Localized;
};

export type Plan = {
  id: string;
  name: Localized;
  prices: Record<BranchId, number>;
  note?: Localized;
};

export type AddOn = {
  id: string;
  name: Localized;
  price: number;
  branchId?: BranchId;
  period?: Localized;
};

export type Plans = {
  currency: "EGP";
  note: Localized;
  items: Plan[];
  addOns: AddOn[];
};

export type GymClass = {
  id: string;
  name: Localized;
  branchId: BranchId;
  trainerId: string;
  duration: number;
  level: Localized;
  description?: Localized;
  sessions: { day: Day; start: string }[];
};

export type ScheduleSlot = {
  id: string;
  classId: string;
  branchId: BranchId;
  trainerId: string;
  day: Day;
  start: string;
  end: string;
  duration: number;
};

export type Trainer = {
  id: string;
  name: Localized;
  specialty: Localized;
  years: number;
  branchIds: BranchId[];
  certifications: Localized[];
  bio: Localized;
  initials: Localized;
};

export type Offer = {
  id: string;
  title: Localized;
  description: Localized;
  active: boolean;
  expiresOn?: string;
};

export type Testimonial = {
  id: string;
  name: Localized;
  quote: Localized;
  rating: 3 | 4 | 5;
  planId: string;
  branchId: string;
  date: string;
};

export type Faq = {
  id: string;
  question: Localized;
  answer: Localized;
};

export type ResourceMap = {
  gym: Gym;
  branches: Branch[];
  plans: Plans;
  classes: GymClass[];
  schedule: ScheduleSlot[];
  trainers: Trainer[];
  offers: Offer[];
  testimonials: Testimonial[];
  faq: Faq[];
};

export type Resource = keyof ResourceMap;
export type GymSeed = Omit<ResourceMap, "gym" | "schedule"> & { gym: Omit<Gym, "ui"> };

export type FieldError = "required" | "invalid" | "too_long" | "mismatch";
export type SubmissionError = {
  ok: false;
  error: string;
  fields?: Record<string, FieldError>;
};
export type SubmissionResult = { ok: true } | SubmissionError;

