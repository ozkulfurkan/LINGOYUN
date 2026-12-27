#!/usr/bin/env node
// Uploads one screenshot of the plans screen as the App Review screenshot of
// every subscription and in-app purchase that has none yet. Customers never
// see it.
//
//   node scripts/asc-review-screenshot.mjs <file.png> [--replace]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { asc, findApp } from './asc.mjs';

const KINDS = {
  subscription: {
    parent: 'subscriptions',
    type: 'subscriptionAppStoreReviewScreenshots',
    relation: 'subscription',
    current: (id) => `/v1/subscriptions/${id}/appStoreReviewScreenshot`,
  },
  purchase: {
    parent: 'inAppPurchases',
    type: 'inAppPurchaseAppStoreReviewScreenshots',
    relation: 'inAppPurchaseV2',
    current: (id) => `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`,
  },
};

async function products() {
  const app = await findApp();
  const list = [];
  const { data: groups } = await asc('GET', `/v1/apps/${app.id}/subscriptionGroups`);
  for (const group of groups) {
    const { data } = await asc('GET', `/v1/subscriptionGroups/${group.id}/subscriptions`);
    list.push(...data.map((p) => ({ ...p, kind: KINDS.subscription })));
  }
  const { data } = await asc('GET', `/v1/apps/${app.id}/inAppPurchasesV2`);
  list.push(...data.map((p) => ({ ...p, kind: KINDS.purchase })));
  return list;
}

async function existing(kind, id) {
  try {
    return (await asc('GET', kind.current(id)))?.data ?? null;
  } catch (e) {
    if (e.message.includes('→ 404')) return null;
    throw e;
  }
}

async function upload({ kind, id }, file) {
  const bytes = fs.readFileSync(file);
  const { data: shot } = await asc('POST', `/v1/${kind.type}`, {
    data: {
      type: kind.type,
      attributes: { fileName: path.basename(file), fileSize: bytes.length },
      relationships: { [kind.relation]: { data: { type: kind.parent, id } } },
    },
  });
  for (const op of shot.attributes.uploadOperations) {
    const headers = Object.fromEntries(op.requestHeaders.map((h) => [h.name, h.value]));
    const body = bytes.subarray(op.offset, op.offset + op.length);
    const res = await fetch(op.url, { method: op.method, headers, body });
    if (!res.ok) throw new Error(`upload part → ${res.status}`);
  }
  await asc('PATCH', `/v1/${kind.type}/${shot.id}`, {
    data: {
      type: kind.type,
      id: shot.id,
      attributes: {
        uploaded: true,
        sourceFileChecksum: crypto.createHash('md5').update(bytes).digest('hex'),
      },
    },
  });
}

async function main() {
  const file = process.argv[2];
  if (!file || !fs.existsSync(file)) throw new Error('give the screenshot file');
  for (const product of await products()) {
    const name = product.attributes.productId;
    const old = await existing(product.kind, product.id);
    if (old && !process.argv.includes('--replace')) {
      console.log(`${name}: has one already`);
      continue;
    }
    if (old) await asc('DELETE', `/v1/${product.kind.type}/${old.id}`);
    await upload(product, file);
    console.log(`${name}: uploaded`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
