/**
 * Applies the data patches in prisma/sql/*.sql to the database in
 * DATABASE_URL, in file-name order. Runs before every production build.
 *
 * Hostinger does not run migrations on deploy and its MySQL only accepts
 * connections from the server itself, so the build — which runs there — is
 * where a data change can reach production. Every patch must therefore be
 * idempotent (INSERT … ON DUPLICATE KEY UPDATE, UPDATE … WHERE): running it
 * on every build must change nothing after the first time.
 *
 * Never fails the build: an unreachable database or a failing patch is
 * reported and skipped, and the site still deploys.
 */
import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import mariadb from "mariadb";

const DIR = path.join(process.cwd(), "prisma", "sql");

function connectionConfig(url) {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, "")),
    connectTimeout: 10_000,
    multipleStatements: true,
  };
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn("[sql] DATABASE_URL is not set — skipping data patches.");
    return;
  }

  const files = (await readdir(DIR).catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
  if (files.length === 0) return;

  let conn;
  try {
    conn = await mariadb.createConnection(connectionConfig(url));
  } catch (error) {
    console.warn(`[sql] database unreachable — skipping data patches (${error.message})`);
    return;
  }

  try {
    for (const file of files) {
      try {
        const result = await conn.query(await readFile(path.join(DIR, file), "utf8"));
        const rows = [result].flat().reduce((n, r) => n + (r?.affectedRows ?? 0), 0);
        console.log(`[sql] ✓ ${file} (${rows} row(s) affected)`);
      } catch (error) {
        console.warn(`[sql] ✗ ${file}: ${error.message}`);
        // A patch that opened a transaction must not leave it to the next file.
        await conn.query("ROLLBACK").catch(() => {});
      }
    }
  } finally {
    await conn.end();
  }
}

await main();
