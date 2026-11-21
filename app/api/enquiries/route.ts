import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ensureDataDirs, enquiriesFile, readJson, requireAdmin, writeJson } from '../../../lib/server/adminStore';

interface EnquiryRecord {
  id: string;
  reference: string;
  receivedAt: string;
  status: 'new' | 'reviewed' | 'closed';
  data: Record<string, unknown>;
}

const submissionAttempts = new Map<string, { count: number; resetAt: number }>();

function submissionAllowed(request: NextRequest) {
  const key = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown';
  const now = Date.now();
  const entry = submissionAttempts.get(key);
  if (!entry || entry.resetAt < now) {
    submissionAttempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

export async function GET(request: NextRequest) {
  await ensureDataDirs();
  if (!await requireAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const enquiries = await readJson<EnquiryRecord[]>(enquiriesFile, []);
  return NextResponse.json({ enquiries: enquiries.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)) });
}

export async function POST(request: NextRequest) {
  await ensureDataDirs();
  if (!submissionAllowed(request)) {
    return NextResponse.json({ error: 'Too many enquiries. Please try again later.' }, { status: 429 });
  }
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'Invalid enquiry.' }, { status: 400 });
  const serialized = JSON.stringify(body);
  if (serialized.length > 100_000) return NextResponse.json({ error: 'Enquiry is too large.' }, { status: 413 });

  const reference = `PPB-ATELIER-${Math.floor(10000 + Math.random() * 90000)}`;
  const record: EnquiryRecord = {
    id: crypto.randomUUID(),
    reference,
    receivedAt: new Date().toISOString(),
    status: 'new',
    data: body,
  };
  const existing = await readJson<EnquiryRecord[]>(enquiriesFile, []);
  await writeJson(enquiriesFile, [record, ...existing].slice(0, 1000));
  return NextResponse.json({ reference });
}

export async function PATCH(request: NextRequest) {
  await ensureDataDirs();
  if (!await requireAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json().catch(() => null) as { id?: string; status?: EnquiryRecord['status'] } | null;
  if (!body?.id || !body.status || !['new', 'reviewed', 'closed'].includes(body.status)) {
    return NextResponse.json({ error: 'Invalid status update.' }, { status: 400 });
  }
  const existing = await readJson<EnquiryRecord[]>(enquiriesFile, []);
  const updated = existing.map((entry) => entry.id === body.id ? { ...entry, status: body.status as EnquiryRecord['status'] } : entry);
  await writeJson(enquiriesFile, updated);
  return NextResponse.json({ updated: true });
}
