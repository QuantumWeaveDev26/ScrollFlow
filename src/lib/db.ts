import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  googleSubject?: string;
  provider: "email" | "google";
  createdAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface StudioRequestRecord {
  id: string;
  name: string;
  email: string;
  projectType: string;
  goal: string;
  pages: string;
  references: string;
  timeline: string;
  notes: string;
  createdAt: string;
}

export interface NewsletterRecord {
  email: string;
  subscribedAt: string;
}

export interface CopyEventRecord {
  itemId: string;
  userId?: string;
  copiedAt: string;
}

export interface CustomTemplateEditRecord {
  id: string;
  userId?: string;
  templateSlug: string;
  brandTitle: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  bgColor: string;
  accentColor: string;
  accentSecondary: string;
  customNotes: string;
  builderState?: unknown;
  updatedAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  sessions: SessionRecord[];
  favorites: Record<string, string[]>;
  newsletter: NewsletterRecord[];
  studioRequests: StudioRequestRecord[];
  copyEvents: CopyEventRecord[];
  customEdits: CustomTemplateEditRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "scrollflow-db.json");

const DEFAULT_DB: DatabaseSchema = {
  users: [],
  sessions: [],
  favorites: {},
  newsletter: [],
  studioRequests: [],
  copyEvents: [],
  customEdits: [],
};

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
  }
}

export async function readDb(): Promise<DatabaseSchema> {
  await ensureDbFile();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: parsed.users ?? [],
      sessions: parsed.sessions ?? [],
      favorites: parsed.favorites ?? {},
      newsletter: parsed.newsletter ?? [],
      studioRequests: parsed.studioRequests ?? [],
      copyEvents: parsed.copyEvents ?? [],
      customEdits: parsed.customEdits ?? [],
    };
  } catch {
    return { ...DEFAULT_DB };
  }
}

export async function mutateDb<T>(
  mutator: (db: DatabaseSchema) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = async () => {
    const db = await readDb();
    result = await mutator(db);
    await ensureDbFile();
    const tmpFile = `${DB_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmpFile, DB_FILE);
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export const SESSION_COOKIE_NAME = "scrollflow_session";

export async function getUserBySessionToken(
  token: string | undefined
): Promise<UserRecord | null> {
  if (!token) return null;
  const db = await readDb();
  const now = Date.now();
  const session = db.sessions.find(
    (s) => s.token === token && new Date(s.expiresAt).getTime() > now
  );
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}
