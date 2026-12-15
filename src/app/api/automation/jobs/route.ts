import { createHash, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { recordAuditLog } from '@/lib/audit';

export const runtime = 'nodejs';
const sectors = {
  government: 'وظائف حكومية',
  military: 'وظائف عسكرية',
  corporate: 'وظائف شركات كبرى',
  training: 'تدريب وتأهيل',
  remote: 'وظائف عن بعد',
} as const;
const genders = {
  both: 'للجنسين (رجال ونساء)',
  male: 'للرجال',
  female: 'للنساء',
  unspecified: 'غير محدد في المصدر',
} as const;

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function authorized(request: NextRequest) {
  const secret = process.env.JOBS_AUTOMATION_TOKEN || '';
  const provided = request.headers.get('authorization') || '';
  if (secret.length < 32 || !provided.startsWith('Bearer ')) return false;
  const hash = (v: string) => createHash('sha256').update(v).digest();
  return timingSafeEqual(hash(secret), hash(provided.slice(7)));
}

class InputError extends Error {}
function field(obj: Record<string, unknown>, key: string, max: number, required = true) {
  const v = obj[key];
  if (v === undefined && !required) return '';
  if (typeof v !== 'string' || v.length > max || (required && !v.trim())) {
    throw new InputError(`Invalid field: ${key}`);
  }
  return v.trim();
}
function list(obj: Record<string, unknown>, key: string) {
  const v = obj[key];
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > 30 || v.some(x => typeof x !== 'string' || x.length > 500)) {
    throw new InputError(`Invalid list: ${key}`);
  }
  return [...new Set((v as string[]).map(x => x.trim()).filter(Boolean))];
}
function url(obj: Record<string, unknown>, key: string, required = true) {
  const raw = field(obj, key, 2048, required);
  if (!raw) return '';
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || !u.hostname.includes('.') || u.username || u.password ||
        u.hostname === 'localhost' || u.hostname.endsWith('.local')) throw new Error();
    // No fetching of user-provided URLs is performed by this endpoint.
    return raw;
  } catch {
    throw new InputError(`Invalid HTTPS URL: ${key}`);
  }
}
function canonical(raw: string) {
  const u = new URL(raw);
  u.hash = '';
  for (const key of [...u.searchParams.keys()]) {
    if (/^(utm_.*|gclid|fbclid|msclkid)$/i.test(key)) u.searchParams.delete(key);
  }
  u.searchParams.sort();
  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, '');
  return u.toString();
}
function date(obj: Record<string, unknown>, key: string) {
  const v = field(obj, key, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new InputError(`Invalid date: ${key}`);
  const d = new Date(v + 'T00:00:00Z');
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== v) {
    throw new InputError(`Invalid date: ${key}`);
  }
  return v;
}
function todayRiyadh() {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  return `${p.find(x => x.type === 'year')?.value}-${p.find(x => x.type === 'month')?.value}-${p.find(x => x.type === 'day')?.value}`;
}
function normalize(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new InputError('Expected JSON object');
  const o = body as Record<string, unknown>;
  const allowed = new Set(['publish', 'title', 'company', 'companyLogo', 'sector', 'gender', 'city',
    'location', 'startDate', 'endDate', 'sourcePublishedAt', 'applicationUrl', 'sourceUrl', 'qualifications',
    'experience', 'salary', 'summary', 'description', 'requirements', 'benefits', 'tags']);
  if (Object.keys(o).some(k => !allowed.has(k))) throw new InputError('Unknown field');
  if ('publish' in o && typeof o.publish !== 'boolean') throw new InputError('publish must be boolean');
  const title = field(o, 'title', 200), company = field(o, 'company', 200);
  if (title.length < 4 || company.length < 3) throw new InputError('Title or company is too short');
  const sector = field(o, 'sector', 30) as keyof typeof sectors;
  if (!Object.hasOwn(sectors, sector)) throw new InputError('Invalid sector');
  const gender = (field(o, 'gender', 30, false) || 'unspecified') as keyof typeof genders;
  if (!Object.hasOwn(genders, gender)) throw new InputError('Invalid gender');
  const start = date(o, 'startDate'), end = date(o, 'endDate');
  const today = todayRiyadh();
  if (end < start || end < today || start > today) throw new InputError('Application must be currently open');
  const published = field(o, 'sourcePublishedAt', 40);
  // An exact source publication timestamp with time zone is required for the 24-hour rule.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(published)) {
    throw new InputError('sourcePublishedAt must include time and timezone');
  }
  const sourceTime = Date.parse(published);
  const now = Date.now();
  if (!Number.isFinite(sourceTime) || sourceTime > now || now - sourceTime > 86400000) {
    throw new InputError('Source publication must be within the last 24 hours');
  }
  const applicationUrl = url(o, 'applicationUrl'), sourceUrl = url(o, 'sourceUrl');
  const normalized = canonical(applicationUrl);
  const digest = createHash('sha256').update(normalized).digest('hex');
  const slugBase = title.toLowerCase().replace(/[^\w\u0621-\u064A0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);
  const city = field(o, 'city', 100);
  const row = {
    id: `auto-${digest}`,
    slug: `${slugBase || 'job'}-${digest.slice(0, 16)}`,
    title, company, company_logo: url(o, 'companyLogo', false) || null,
    sector, sector_label: sectors[sector],
    // Legacy schema has no unspecified enum; use neutral label for display.
    gender: gender === 'unspecified' ? 'both' : gender, gender_label: genders[gender],
    qualifications: list(o, 'qualifications'),
    city, location: field(o, 'location', 150, false) || city,
    status: 'active', start_date: start, end_date: end,
    experience: field(o, 'experience', 500, false) || 'غير محددة في المصدر',
    salary: field(o, 'salary', 500, false) || 'غير معلن في المصدر',
    summary: field(o, 'summary', 600), description: field(o, 'description', 12000),
    requirements: list(o, 'requirements'), benefits: list(o, 'benefits'),
    application_url: applicationUrl, source_url: sourceUrl,
    featured: false, urgent: false, views_count: 1, tags: list(o, 'tags'),
  };
  return { row, normalized, sourcePublishedAt: published, publish: o.publish === true };
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return reply(401, { success: false, error: 'Unauthorized' });
  if (!isSupabaseConfigured || !supabase || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return reply(503, { success: false, error: 'Server storage is not configured' });
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return reply(415, { success: false, error: 'Expected application/json' });
  }
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 65536) return reply(413, { success: false, error: 'Payload too large' });
  let input: ReturnType<typeof normalize>;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 65536) return reply(413, { success: false, error: 'Payload too large' });
    input = normalize(JSON.parse(raw));
  } catch (err) {
    return reply(400, { success: false, error: err instanceof InputError ? err.message : 'Invalid JSON' });
  }

  try {
    // Exact normalized URL matching also checks manually published jobs.
    // Paginate because the database may enforce a row limit.
    for (let from = 0; ; from += 500) {
      const { data, error } = await supabase.from('jobs').select('id,application_url').order('id').range(from, from + 499);
      if (error || !data) return reply(503, { success: false, error: 'Duplicate check unavailable' });
      const existing = data.find(j => {
        try { return j.id === input.row.id || canonical(j.application_url) === input.normalized; }
        catch { return j.id === input.row.id; }
      });
      if (existing) return reply(409, { success: false, error: 'Duplicate application URL', id: existing.id });
      if (data.length < 500) break;
    }
    if (!input.publish) return reply(200, { success: true, preview: true, data: input.row });
    if (process.env.JOBS_AUTOMATION_PUBLISH_ENABLED !== 'true') {
      return reply(403, { success: false, error: 'Automatic publishing is disabled' });
    }
    // Primary-key constraint makes concurrent automation submissions of the same URL safe.
    const { error } = await supabase.from('jobs').insert(input.row);
    if (error?.code === '23505') return reply(409, { success: false, error: 'Duplicate job' });
    if (error) return reply(503, { success: false, error: 'Database insert failed' });
    await recordAuditLog('create_job', input.row.id, {
      origin: 'automation', title: input.row.title, company: input.row.company,
      sourcePublishedAt: input.sourcePublishedAt, sourceUrl: input.row.source_url,
    });
    return reply(201, { success: true, published: true, id: input.row.id, slug: input.row.slug });
  } catch {
    return reply(503, { success: false, error: 'Storage unavailable' });
  }
}
