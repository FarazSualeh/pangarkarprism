import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  ensureDataDirs,
  getAdminConfig,
  hashPassword,
  constantTimeEqual,
  signSession,
  requireAdmin,
  rateLimitKey,
  updateJson,
  authFile,
  AdminConfig,
} from '../../../../lib/server/adminStore';

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: NextRequest) {
  return rateLimitKey(request);
}

function loginAllowed(request: NextRequest) {
  const key = clientKey(request);
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 8) return false;
  entry.count += 1;
  return true;
}

export async function GET(request: NextRequest) {
  await ensureDataDirs();
  const config = await getAdminConfig();
  const authenticated = !!(await requireAdmin(request));
  return NextResponse.json({ configured: !!config, authenticated });
}

export async function POST(request: NextRequest) {
  await ensureDataDirs();
  const body = await request.json().catch(() => ({})) as { password?: string; action?: 'login' | 'setup' | 'logout' };
  const password = typeof body.password === 'string' ? body.password : '';
  if (body.action !== 'logout' && !loginAllowed(request)) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  }

  if (body.action === 'logout') {
    const response = NextResponse.json({ authenticated: false });
    response.cookies.set('ppb_admin_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 });
    return response;
  }

  const config = await getAdminConfig();
  if (body.action === 'setup') {
    if (config) return NextResponse.json({ error: 'Admin password is already configured.' }, { status: 409 });
    if (password.length < 12) return NextResponse.json({ error: 'Use at least 12 characters.' }, { status: 400 });

    const passwordSalt = crypto.randomBytes(24).toString('base64');
    const nextConfig = {
      passwordSalt,
      passwordHash: hashPassword(password, passwordSalt),
      secret: crypto.randomBytes(48).toString('base64'),
      createdAt: new Date().toISOString(),
    };
    const savedConfig = await updateJson<AdminConfig | null>(authFile, null, (current) => current || nextConfig);
    if (!savedConfig || savedConfig !== nextConfig) {
      return NextResponse.json({ error: 'Admin password is already configured.' }, { status: 409 });
    }
    const response = NextResponse.json({ configured: true, authenticated: true });
    response.cookies.set('ppb_admin_session', signSession(savedConfig.secret), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 12 * 60 * 60,
    });
    return response;
  }

  if (!config) return NextResponse.json({ configured: false, error: 'Owner password has not been set up.' }, { status: 409 });
  if (password.length === 0) return NextResponse.json({ error: 'Password is required.' }, { status: 400 });

  const candidate = hashPassword(password, config.passwordSalt);
  if (!constantTimeEqual(candidate, config.passwordHash)) {
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
  }

  const response = NextResponse.json({ configured: true, authenticated: true });
  response.cookies.set('ppb_admin_session', signSession(config.secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 12 * 60 * 60,
  });
  return response;
}
