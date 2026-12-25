import { NextResponse } from 'next/server';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || '';

// P0: حد محاولات دخول الإدارة — قفل مؤقت بالذاكرة كطبقة أولى،
// وRedis (إن ضُبط) كطبقة مشتركة. ملاحظة: ذاكرة serverless لا تُشارك
// بين النسخ، فالحد الفعّال كليًا يحتاج عدّادًا ذريًا في Supabase (P1).
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; lockedUntil: number }>();

function lockedFor(ip: string): number {
  const entry = failures.get(ip);
  if (!entry) return 0;
  const remaining = entry.lockedUntil - Date.now();
  if (remaining <= 0) {
    failures.delete(ip);
    return 0;
  }
  return Math.ceil(remaining / 1000);
}

function recordFailure(ip: string): void {
  const entry = failures.get(ip) || { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= MAX_FAILURES) {
    entry.lockedUntil = Date.now() + LOCK_MS;
    entry.count = 0;
  }
  failures.set(ip, entry);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const wait = lockedFor(ip);
  if (wait > 0) {
    return NextResponse.json(
      { error: `محاولات كثيرة. أعد المحاولة بعد ${Math.ceil(wait / 60)} دقيقة.` },
      { status: 429, headers: { 'Retry-After': String(wait) } },
    );
  }
  const rl = await rateLimit({ key: 'admin-login', identifier: ip, limit: 10, window: 900 });
  if (rl.limited) {
    return NextResponse.json(
      { error: 'محاولات كثيرة. أعد المحاولة لاحقًا.' },
      { status: 429, headers: { 'Retry-After': String(rl.resetIn) } },
    );
  }
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return NextResponse.json({ error: 'إعداد الاتصال بقاعدة البيانات غير مكتمل' }, { status: 503 });
  }
  try {
    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password : '';
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_login`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_password: password }),
      cache: 'no-store',
    });
    if (!response.ok) return NextResponse.json({ error: 'تعذر التحقق من حساب المدير' }, { status: 500 });
    const token = await response.json();
    if (!token) {
      recordFailure(ip);
      await new Promise((resolve) => setTimeout(resolve, 600));
      return NextResponse.json({ error: 'كلمة السر غير صحيحة' }, { status: 401 });
    }
    failures.delete(ip);
    const result = NextResponse.json({ ok: true });
    result.cookies.set('dj_admin', String(token), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 12 });
    return result;
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }
}
