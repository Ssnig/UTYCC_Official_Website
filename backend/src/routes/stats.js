import { Router } from 'express';
import { query } from '../db.js';
import { ok, asyncHandler } from '../utils/helpers.js';
import { validateBody, statsUpdateSchema } from '../utils/validate.js';
import { requireAdmin, requireTrustedOrigin } from '../middleware/auth.js';

const router = Router();
router.use(requireTrustedOrigin);
router.use(requireAdmin);

async function getSettings(keys) {
  const { rows } = await query(
    `SELECT setting_key, setting_value FROM stats_settings WHERE setting_key = ANY($1)`, [keys]);
  return Object.fromEntries(rows.map(r => [r.setting_key, r.setting_value]));
}

router.get('/', asyncHandler(async (_req, res) => {
  const s = await getSettings(['students_stat', 'acceptance_rate_stat']);
  ok(res, {
    students_stat: s.students_stat ?? '3000',
    acceptance_rate_stat: s.acceptance_rate_stat ?? '21',
  });
}));

router.put('/', validateBody(statsUpdateSchema), asyncHandler(async (req, res) => {
  const { students_stat, acceptance_rate_stat } = req.body;
  for (const [key, value] of [['students_stat', students_stat], ['acceptance_rate_stat', acceptance_rate_stat]]) {
    if (value === undefined) continue;
    await query(
      `INSERT INTO stats_settings (setting_key, setting_value) VALUES ($1, $2)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value`,
      [key, String(value)]
    );
  }
  ok(res, { message: 'Stats saved' });
}));

export default router;
