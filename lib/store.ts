import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { days, type GymSeed, type Localized, type Resource, type ResourceMap, type ScheduleSlot } from "./model";

const dataDirectory = path.join(process.cwd(), "data");
const copyFiles = ["ui.json", "operations-ui.json", "info-ui.json"];
const cairoDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

async function readJson<T>(filename: string): Promise<T> {
  const data = await readFile(path.join(dataDirectory, filename), "utf8");
  return JSON.parse(data) as T;
}

export function readSeed() {
  return readJson<GymSeed>("gym.json");
}

async function readCopy(filename: string): Promise<Record<string, Localized>> {
  try {
    return await readJson<Record<string, Localized>>(filename);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

function makeSchedule(classes: GymSeed["classes"]): ScheduleSlot[] {
  return classes
    .flatMap(item => item.sessions.map(({ day, start }) => {
      const [hours, minutes] = start.split(":").map(Number);
      const endMinutes = hours * 60 + minutes + item.duration;
      const end = [Math.floor(endMinutes / 60) % 24, endMinutes % 60]
        .map(part => String(part).padStart(2, "0")).join(":");
      return {
        id: `${item.id}-${day}-${start.replace(":", "")}`,
        classId: item.id,
        branchId: item.branchId,
        trainerId: item.trainerId,
        day,
        start,
        end,
        duration: item.duration,
      };
    }))
    .sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day) || a.start.localeCompare(b.start));
}

const resources: { [K in Resource]: (seed: GymSeed) => ResourceMap[K] | Promise<ResourceMap[K]> } = {
  async gym(seed) {
    const dictionaries = await Promise.all(copyFiles.map(readCopy));
    return { ...seed.gym, ui: Object.fromEntries(dictionaries.flatMap(dictionary => Object.entries(dictionary))) };
  },
  branches: seed => seed.branches,
  plans: seed => seed.plans,
  classes: seed => seed.classes,
  schedule: seed => makeSchedule(seed.classes),
  trainers: seed => seed.trainers,
  offers(seed) {
    const today = cairoDate.format(new Date());
    return seed.offers.map(offer => ({
      ...offer,
      active: offer.active && (!offer.expiresOn || offer.expiresOn >= today),
    }));
  },
  testimonials: seed => seed.testimonials,
  faq: seed => seed.faq,
};

export function isResource(value: string): value is Resource {
  return Object.hasOwn(resources, value);
}

export async function readResource<K extends Resource>(resource: K): Promise<ResourceMap[K]> {
  return resources[resource](await readSeed());
}

type SubmissionFile = "messages.json" | "trials.json";
const pendingWrites: Partial<Record<SubmissionFile, Promise<void>>> = {};

export function saveSubmission(filename: SubmissionFile, data: Record<string, string>) {
  const record = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
  const previous = pendingWrites[filename] ?? Promise.resolve();
  const write = previous.then(async () => {
    const records = await readJson<unknown[]>(filename).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    if (!Array.isArray(records)) throw new Error("Invalid submission store");

    const destination = path.join(dataDirectory, filename);
    const temporary = path.join(dataDirectory, `.${filename}.${record.id}.tmp`);
    try {
      const contents = JSON.stringify([...records, record], null, 2) + "\n";
      await writeFile(temporary, contents, { encoding: "utf8", flag: "wx" });
      await rename(temporary, destination);
    } finally {
      await rm(temporary, { force: true });
    }
  });

  // A failed submission must not prevent the next request from writing.
  pendingWrites[filename] = write.catch(() => {});
  return write;
}
