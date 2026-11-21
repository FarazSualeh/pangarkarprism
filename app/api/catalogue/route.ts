import { NextResponse } from 'next/server';
import { ensureDataDirs, readJson, stateFile } from '../../../lib/server/adminStore';
import { products as defaultProducts } from '../../../src/data/products';
import { siteConfig as defaultSiteConfig } from '../../../src/data/siteConfig';

export async function GET() {
  await ensureDataDirs();
  const state = await readJson<{
    site?: typeof defaultSiteConfig;
    products?: typeof defaultProducts;
  }>(stateFile, { site: defaultSiteConfig, products: defaultProducts });

  const products = (state.products || defaultProducts).filter(
    (product) => product.isPublished !== false
  );

  return NextResponse.json({
    site: state.site || defaultSiteConfig,
    products,
  }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
