import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { cookies } from "next/headers";
import { getUserBySessionToken, SESSION_COOKIE_NAME } from "./db";
export async function owner() {
  return (
    await getUserBySessionToken(
      (await cookies()).get(SESSION_COOKIE_NAME)?.value,
    )
  )?.id;
}
export function registry<T>(fn: (db: DatabaseSync) => T) {
  const db = new DatabaseSync(
    path.join(process.cwd(), "data", "releases.sqlite"),
  );
  try {
    db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS builds(id TEXT PRIMARY KEY, owner TEXT, name TEXT, created INTEGER);
 CREATE INDEX IF NOT EXISTS owned ON builds(owner,created);
 CREATE TABLE IF NOT EXISTS visits(site TEXT,day TEXT,views INTEGER,PRIMARY KEY(site,day));
 CREATE TABLE IF NOT EXISTS releases(site TEXT PRIMARY KEY, owner TEXT, current TEXT);
 CREATE TABLE IF NOT EXISTS versions(site TEXT, build TEXT, released INTEGER, PRIMARY KEY(site,build));
 CREATE TABLE IF NOT EXISTS inbox(id TEXT PRIMARY KEY,site TEXT,build TEXT,created INTEGER,kind TEXT,email TEXT,details TEXT,total INTEGER);
 CREATE INDEX IF NOT EXISTS mail ON inbox(site,created);`);
    return fn(db);
  } finally {
    db.close();
  }
}
export function liveBuild(site: string) {
  return registry(
    (db) =>
      db.prepare("SELECT current FROM releases WHERE site=?").get(site)
        ?.current as string | undefined,
  );
}
