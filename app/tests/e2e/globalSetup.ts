import { execFileSync } from "node:child_process";
import path from "node:path";

export default function globalSetup() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required for E2E tests");
  }
  const prisma = path.join(process.cwd(), "node_modules", "prisma", "build", "index.js");
  execFileSync(process.execPath, [prisma, "migrate", "deploy"], { stdio: "inherit" });
  execFileSync(process.execPath, [prisma, "db", "seed"], { stdio: "inherit" });
}
