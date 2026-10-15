import { Pool } from "pg";

const globalDb = globalThis as typeof globalThis & { sudokuOnlinePool?: Pool };

export function getServerDb() {
  const connectionString = [process.env.POSTGRES_URL, process.env.DATABASE_URL].find(
    (value) => value && /^postgres(ql)?:\/\//.test(value) && !value.includes("[SENSITIVE]"),
  );
  if (!connectionString) return null;
  return (globalDb.sudokuOnlinePool ??= new Pool({
    connectionString,
    max: 4,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 10000,
  }));
}
