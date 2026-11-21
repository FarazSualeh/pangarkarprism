import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { ensureDir, requireAdmin, uploadDir } from '../../../../lib/server/adminStore';

const allowedTypes: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export async function POST(request: NextRequest) {
  if (!await requireAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No image file supplied.' }, { status: 400 });
  }
  if (!allowedTypes[file.type]) {
    return NextResponse.json({ error: 'Only JPEG, PNG, WebP, and AVIF images are allowed.' }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 400 });
  }

  await ensureDir(uploadDir);
  const bytes = Buffer.from(await file.arrayBuffer());
  const signature = bytes.subarray(0, 12);
  const isWebP = signature.subarray(0, 4).toString('ascii') === 'RIFF'
    && signature.subarray(8, 12).toString('ascii') === 'WEBP';
  const isAvif = signature.subarray(4, 12).toString('ascii').includes('ftyp');
  const hasImageSignature =
    (signature[0] === 0xff && signature[1] === 0xd8) ||
    (signature.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (file.type === 'image/webp' && isWebP) ||
    (file.type === 'image/avif' && isAvif);
  if (!hasImageSignature) {
    return NextResponse.json({ error: 'The uploaded file is not a valid image.' }, { status: 400 });
  }

  const filename = `${Date.now()}-${crypto.randomUUID()}.${allowedTypes[file.type]}`;
  await fs.writeFile(path.join(uploadDir, filename), bytes);
  return NextResponse.json({ url: `/uploads/${filename}`, name: filename, size: file.size });
}

export async function DELETE(request: NextRequest) {
  if (!await requireAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const url = new URL(request.url).searchParams.get('url');
  if (!url?.startsWith('/uploads/')) {
    return NextResponse.json({ error: 'Invalid upload URL.' }, { status: 400 });
  }
  const filename = path.basename(url);
  await fs.unlink(path.join(uploadDir, filename)).catch(() => undefined);
  return NextResponse.json({ deleted: true });
}
