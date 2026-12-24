import { Router } from 'express';
import { query } from '../db.js';
import { ok, fail, asyncHandler, MAJORS, MAJOR_LABELS, STATE_REGIONS, RACES, RELIGIONS, ACADEMIC_YEARS } from '../utils/helpers.js';

const router = Router();

// Public reference data (majors, regions, etc.) used by the registration wizard
router.get('/meta', (_req, res) => {
  ok(res, { majors: MAJORS.map(code => ({ code, label: MAJOR_LABELS[code] })), stateRegions: STATE_REGIONS, races: RACES, religions: RELIGIONS, academicYears: ACADEMIC_YEARS });
});

// Homepage settings: announcement banner + enrollment status
router.get('/settings', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT setting_key, setting_value FROM site_settings');
  const s = Object.fromEntries(rows.map(r => [r.setting_key, r.setting_value]));
  ok(res, {
    announcement_text: s.announcement_text ?? '',
    announcement_status: s.announcement_status ?? 'disabled',
    enrollment_status: s.enrollment_status ?? 'open',
  });
}));

// Homepage counters
router.get('/stats', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT setting_key, setting_value FROM stats_settings');
  const s = Object.fromEntries(rows.map(r => [r.setting_key, r.setting_value]));
  ok(res, {
    students_stat: s.students_stat ?? '3000',
    acceptance_rate_stat: s.acceptance_rate_stat ?? '21',
  });
}));

// Public activity gallery (replaces gallery_data.json)
router.get('/activities', asyncHandler(async (_req, res) => {
  const { rows } = await query(
    'SELECT id, image_url, title_en, title_my, description_en, description_my, tag, activity_date, created_at FROM activities ORDER BY created_at DESC'
  );
  ok(res, { activities: rows });
}));

// Public exam results lookup
router.get('/exam-results', asyncHandler(async (req, res) => {
  const { year, semester, major } = req.query;
  const conditions = [];
  const params = [];
  if (year) { params.push(year); conditions.push(`year = $${params.length}`); }
  if (semester) { params.push(semester); conditions.push(`semester = $${params.length}`); }
  if (major) { params.push(major.toUpperCase()); conditions.push(`major = $${params.length}`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT id, year, semester, major, image_path, uploaded_at FROM exam_results ${where} ORDER BY uploaded_at DESC`,
    params
  );
  ok(res, { results: rows });
}));

// Distinct filter values for the exam results page
router.get('/exam-results/filters', asyncHandler(async (_req, res) => {
  const [years, semesters, majors] = await Promise.all([
    query('SELECT DISTINCT year FROM exam_results ORDER BY year'),
    query('SELECT DISTINCT semester FROM exam_results ORDER BY semester'),
    query('SELECT DISTINCT major FROM exam_results ORDER BY major'),
  ]);
  ok(res, {
    years: years.rows.map(r => r.year),
    semesters: semesters.rows.map(r => r.semester),
    majors: majors.rows.map(r => r.major),
  });
}));

export default router;
