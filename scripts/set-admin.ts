/**
 * Changes the existing admin's sign-in email and password: `npm run admin:set`.
 * Takes the new values from ADMIN_EMAIL / ADMIN_PASSWORD (.env or .env.local).
 *
 * Needed because `npm run seed` only creates the first admin; editing .env afterwards changes nothing.
 * With more than one admin, say which one to change: `npm run admin:set -- --from old@example.com`.
 * Signs that admin out everywhere. Never prints the password.
 */
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db } from "../src/db";
import { account, session, user } from "../src/db/schema";

function fail(message: string): never {
  console.error(`✗ ${message}`);
  process.exit(1);
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) fail("Set ADMIN_EMAIL to the new sign-in email.");
  if (!password || password.length < 8) fail("Set ADMIN_PASSWORD to the new password (at least 8 characters).");

  const fromIndex = process.argv.indexOf("--from");
  const from = fromIndex > 0 ? process.argv[fromIndex + 1]?.trim().toLowerCase() : undefined;
  const admins = db.select({ id: user.id, email: user.email }).from(user).where(eq(user.role, "admin")).all();
  const target = from ? admins.find((a) => a.email === from) : admins.length === 1 ? admins[0] : undefined;
  if (!target) {
    fail(
      admins.length === 0
        ? "There is no admin yet. Run `npm run seed` to create one."
        : from
          ? `No admin has the email ${from}. Admins: ${admins.map((a) => a.email).join(", ")}`
          : `There are ${admins.length} admins (${admins.map((a) => a.email).join(", ")}). Say which to change: npm run admin:set -- --from <email>`,
    );
  }

  const taken = db.select({ id: user.id, role: user.role }).from(user).where(eq(user.email, email)).get();
  if (taken && taken.id !== target.id) fail(`${email} already belongs to another account (${taken.role}). Use a different email.`);

  const hash = await hashPassword(password);
  db.transaction((tx) => {
    tx.update(user).set({ email, emailVerified: true, updatedAt: new Date() }).where(eq(user.id, target.id)).run();
    const credential = tx
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, target.id), eq(account.providerId, "credential")))
      .get();
    if (credential) tx.update(account).set({ password: hash, updatedAt: new Date() }).where(eq(account.id, credential.id)).run();
    else tx.insert(account).values({ id: randomUUID(), accountId: target.id, providerId: "credential", userId: target.id, password: hash }).run();
    tx.delete(session).where(eq(session.userId, target.id)).run();
  });

  console.log(`✓ Admin ${target.email === email ? email : `${target.email} → ${email}`}: new password set, signed out everywhere.`);
}

main().catch((e) => fail(e instanceof Error ? e.message : String(e)));
