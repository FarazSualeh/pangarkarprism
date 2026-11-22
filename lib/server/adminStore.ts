import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextRequest } from 'next/server';

const dataDir = path.join(process.cwd(), 'data');
export const authFile = path.join(dataDir, 'admin.json');
export const stateFile = path.join(dataDir, 'boutique.json');
export const enquiriesFile = path.join(dataDir, 'enquiries.json');
export const uploadDir = path.join(process.cwd(), 'public', 'uploads');

export async function ensureDir(directory: string) {
  await fs.mkdir(directory, { recursive: true });
}

export async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8')) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return fallback;
    throw error;
  }
}

export async function writeJson(file: string, value: unknown) {
  await ensureDir(path.dirname(file));
  const temporaryFile = `${file}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, {
      encoding: 'utf8',
      mode: 0o600,
    });
    await fs.rename(temporaryFile, file);
  } catch (error) {
    await fs.rm(temporaryFile, { force: true }).catch(() => undefined);
    throw error;
  }
}

const writeLocks = new Map<string, Promise<void>>();

export async function updateJson<T>(
  file: string,
  fallback: T,
  updater: (current: T) => T | Promise<T>,
): Promise<T> {
  const previous = writeLocks.get(file) || Promise.resolve();
  let release!: () => void;
  const currentLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  writeLocks.set(file, currentLock);

  await previous;
  try {
    const current = await readJson(file, fallback);
    const next = await updater(current);
    await writeJson(file, next);
    return next;
  } finally {
    release();
    if (writeLocks.get(file) === currentLock) writeLocks.delete(file);
  }
}

export function rateLimitKey(request: NextRequest) {
  if (process.env.TRUST_PROXY !== 'true') return 'untrusted-client';
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown';
}

export interface AdminConfig {
  passwordSalt: string;
  passwordHash: string;
  secret: string;
  createdAt: string;
}

export async function ensureDataDirs() {
  await Promise.all([ensureDir(dataDir), ensureDir(uploadDir)]);
}

export async function getAdminConfig(): Promise<AdminConfig | null> {
  return readJson<AdminConfig | null>(authFile, null);
}

export function hashPassword(password: string, salt: string) {
  return crypto.pbkdf2Sync(password, salt, 120000, 64, 'sha512').toString('base64');
}

export function constantTimeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function signSession(secret: string) {
  const payload = Buffer.from(JSON.stringify({
    exp: Date.now() + 12 * 60 * 60 * 1000,
    nonce: crypto.randomBytes(16).toString('hex'),
  })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export async function requireAdmin(request: NextRequest) {
  const session = request.cookies.get('ppb_admin_session')?.value;
  const config = await getAdminConfig();
  if (!session || !config) return null;

  const [payload, signature, extra] = session.split('.');
  if (!payload || !signature || extra) return null;
  const expected = crypto.createHmac('sha256', config.secret).update(payload).digest('base64url');
  if (!constantTimeEqual(signature, expected)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number };
    if (!decoded.exp || decoded.exp < Date.now()) return null;
  } catch {
    return null;
  }
  return config;
}
