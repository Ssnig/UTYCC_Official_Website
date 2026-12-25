import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { config } from '../config.js';

export const LEGACY_DEFAULT_PASSWORDS = Object.freeze(['admin123']);

export function isLegacyDefaultPassword(plain) {
  return typeof plain === 'string' && LEGACY_DEFAULT_PASSWORDS.includes(plain);
}

export async function findLegacyDefaultAdmins() {
  const { rows } = await query('SELECT id, admin_user, password FROM admins');
  const flagged = [];
  for (const row of rows) {
    for (const candidate of LEGACY_DEFAULT_PASSWORDS) {
      if (await bcrypt.compare(candidate, row.password)) {
        flagged.push({ id: row.id, admin_user: row.admin_user });
        break;
      }
    }
  }
  return flagged;
}

/**
 * Startup upgrade guard for databases carried over from earlier releases that
 * seeded `admin / admin123`. Fails closed in production; warns loudly in dev.
 */
export async function enforceLegacyAdminGuard() {
  const flagged = await findLegacyDefaultAdmins();
  if (!flagged.length) return;

  const users = flagged.map((a) => a.admin_user).join(', ');
  if (config.isProd) {
    console.error(
      `[security] FATAL: Legacy default password detected on admin account(s): ${users}. `
      + 'Refusing to start in production. Rotate immediately with: '
      + 'NEW_ADMIN_PASSWORD="<strong-password>" npm run admin:reset-password -- <username>'
    );
    process.exit(1);
  }

  console.warn(
    `[security] WARNING: Legacy default password detected on admin account(s): ${users}. `
    + 'Allowed in development only — rotate before deploying via Settings -> Change Password '
    + 'or `npm run admin:reset-password`.'
  );
}
