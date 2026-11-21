import { NextRequest, NextResponse } from 'next/server';
import {
  ensureDataDirs,
  readJson,
  requireAdmin,
  stateFile,
  writeJson,
} from '../../../../lib/server/adminStore';
import { products as defaultProducts } from '../../../../src/data/products';
import { siteConfig as defaultSiteConfig } from '../../../../src/data/siteConfig';

interface BoutiqueState {
  site: typeof defaultSiteConfig;
  products: typeof defaultProducts;
  revision: number;
  updatedAt: string;
  history: Array<{
    revision: number;
    updatedAt: string;
    site: typeof defaultSiteConfig;
    products: typeof defaultProducts;
  }>;
}

async function getState(): Promise<BoutiqueState> {
  return readJson<BoutiqueState>(stateFile, {
    site: defaultSiteConfig,
    products: defaultProducts,
    revision: 0,
    updatedAt: new Date(0).toISOString(),
    history: [],
  });
}

export async function GET(request: NextRequest) {
  await ensureDataDirs();
  if (!await requireAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(await getState(), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  await ensureDataDirs();
  if (!await requireAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null) as
    | { action?: 'save' | 'reset' | 'restore'; site?: typeof defaultSiteConfig; products?: typeof defaultProducts; revision?: number }
    | null;
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const serializedBody = JSON.stringify(body);
  if (serializedBody.length > 2_000_000) {
    return NextResponse.json({ error: 'Boutique update is too large.' }, { status: 413 });
  }

  const current = await getState();

  if (body.action === 'reset') {
    const resetState: BoutiqueState = {
      site: defaultSiteConfig,
      products: defaultProducts,
      revision: current.revision + 1,
      updatedAt: new Date().toISOString(),
      history: [
        ...current.history,
        { revision: current.revision, updatedAt: current.updatedAt, site: current.site, products: current.products },
      ].slice(-20),
    };
    await writeJson(stateFile, resetState);
    return NextResponse.json(resetState);
  }

  if (body.action === 'restore') {
    const found = current.history.find((entry) => entry.revision === body.revision);
    if (!found) return NextResponse.json({ error: 'Revision not found.' }, { status: 404 });
    const restored: BoutiqueState = {
      site: found.site,
      products: found.products,
      revision: current.revision + 1,
      updatedAt: new Date().toISOString(),
      history: [
        ...current.history,
        { revision: current.revision, updatedAt: current.updatedAt, site: current.site, products: current.products },
      ].slice(-20),
    };
    await writeJson(stateFile, restored);
    return NextResponse.json(restored);
  }

  if (!body.site || !Array.isArray(body.products)) {
    return NextResponse.json({ error: 'Site and product data are required.' }, { status: 400 });
  }

  const nextState: BoutiqueState = {
    site: body.site,
    products: body.products,
    revision: current.revision + 1,
    updatedAt: new Date().toISOString(),
    history: [
      ...current.history,
      { revision: current.revision, updatedAt: current.updatedAt, site: current.site, products: current.products },
    ].slice(-20),
  };
  await writeJson(stateFile, nextState);
  return NextResponse.json(nextState);
}
