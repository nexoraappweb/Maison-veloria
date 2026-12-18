#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════
// MAISON VELORIA — Migration de l'admin actuel vers Supabase
//
//   Contrôle à blanc (par défaut, rien n'est écrit) :
//     node scripts/migrate-from-admin.mjs --file veloria-export.json --media ./media-files
//
//   Import réel (idempotent : peut être relancé sans doublons) :
//     SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… \
//     node scripts/migrate-from-admin.mjs --file veloria-export.json --media ./media-files --apply
//
//   Prérequis import réel : npm i @supabase/supabase-js
//   La clé service_role reste sur votre poste : ne la mettez jamais dans le site.
// ═══════════════════════════════════════════════════════════════
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CATS = ['Bagues', 'Colliers', 'Bracelets', 'Boucles d’oreilles'];
const METS = ['Or jaune', 'Or blanc', 'Or rose', 'Argent'];
const STN = ['Diamant', 'Saphir', 'Émeraude', 'Rubis', 'Sans pierre'];
const OS = ['En attente', 'Payée', 'Expédiée', 'Livrée', 'Annulée'];
const CS = ['Nouvelle', 'En cours', 'Devis envoyé', 'Terminée'];
const TAGS = ['', 'Produit', 'Ambiance', 'Atelier', 'Éditorial', 'Logo'];
const PUB = ['Publié', 'Brouillon'];
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', mp4: 'video/mp4', webm: 'video/webm' };

// Champs de l'accueil : clé de l'admin → colonne (ou [colonne, 'media'|'product'] pour une référence)
const HOME_MAP = {
  aT: 'announcement', hS: 'hero_eyebrow', hT: 'hero_title', hB: 'hero_cta', hI: ['hero_media_id', 'media'],
  iT: 'intro', sP: ['signature_product_id', 'product'], sT: 'signature_text',
  k1T: 'craft_1_title', k1D: 'craft_1_text', k1I: ['craft_1_media_id', 'media'],
  k2T: 'craft_2_title', k2D: 'craft_2_text', k2I: ['craft_2_media_id', 'media'],
  k3T: 'craft_3_title', k3D: 'craft_3_text', k3I: ['craft_3_media_id', 'media'],
  cT: 'custom_title', cD: 'custom_text',
  r1: 'reassurance_1', r2: 'reassurance_2', r3: 'reassurance_3', r4: 'reassurance_4',
};

const str = (v) => (v == null ? '' : String(v));
const toNum = (v) => {
  if (v == null || v === '') return null;
  const n = Number(String(v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const toIso = (v) => {
  if (!v) return null;
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? `${v}T12:00:00Z` : v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

// ── Construction des lignes (fonction pure : aucune écriture) ──
export function build(exp, mediaFiles = {}) {
  const warnings = [];
  const errors = [];
  const warn = (t, id, m) => warnings.push(`[${t}] ${id}: ${m}`);
  const fail = (t, id, m) => errors.push(`[${t}] ${id}: ${m}`);
  const now = new Date().toISOString();
  const T = {};

  // Médiathèque
  const mediaIds = new Set();
  T.media = (exp.media || []).map((m) => {
    mediaIds.add(m.id);
    const file = mediaFiles[m.id];
    if (!file) warn('media', m.id, 'fichier image absent du dossier --media : ligne créée sans fichier (le site affichera « Photographie à venir »)');
    if (!TAGS.includes(str(m.tag))) warn('media', m.id, `catégorie inconnue « ${m.tag} » → vide`);
    return {
      id: m.id, name: str(m.name), alt: str(m.alt), tag: TAGS.includes(str(m.tag)) ? str(m.tag) : '',
      storage_path: file ? file.storagePath : null, mime_type: file ? file.mime : null,
      size_bytes: toNum(m.size), created_at: toIso(m.date) || now,
    };
  });
  const media = (v, t, id, col) => {
    if (!v) return null;
    if (!mediaIds.has(v)) { warn(t, id, `${col} : image « ${v} » introuvable dans la médiathèque → ignorée`); return null; }
    return v;
  };

  // Collections
  const colByName = new Map();
  T.collections = (exp.collections || []).map((c) => {
    if (!str(c.name).trim()) fail('collections', c.id, 'nom vide');
    colByName.set(str(c.name).trim().toLowerCase(), c.id);
    return {
      id: c.id, name: str(c.name).trim(), description: str(c.desc),
      cover_media_id: media(c.cover, 'collections', c.id, 'cover'),
      status: PUB.includes(c.status) ? c.status : 'Brouillon', sort_order: Math.trunc(toNum(c.order) ?? 0),
    };
  });

  // Produits
  const productIds = new Set();
  const refs = new Map();
  T.products = [];
  T.product_photos = [];
  for (const p of exp.products || []) {
    productIds.add(p.id);
    const price = toNum(p.p);
    if (!str(p.n).trim()) { fail('products', p.id, 'nom vide'); continue; }
    if (price == null || price < 0) { fail('products', p.id, `prix invalide « ${p.p} »`); continue; }
    if (!CATS.includes(p.c)) { fail('products', p.id, `catégorie invalide « ${p.c} »`); continue; }
    let ref = str(p.ref).trim();
    if (!ref) { ref = `VEL-${String(p.id).slice(-6).toUpperCase()}`; warn('products', p.id, `référence vide → ${ref}`); }
    if (refs.has(ref)) { const old = ref; ref = `${ref}-${p.id}`; warn('products', p.id, `référence « ${old} » déjà utilisée par ${refs.get(old)} → ${ref}`); }
    refs.set(ref, p.id);
    let collection_id = null;
    if (str(p.col).trim()) {
      collection_id = colByName.get(str(p.col).trim().toLowerCase()) || null;
      if (!collection_id) warn('products', p.id, `collection « ${p.col} » introuvable → produit sans collection`);
    }
    if (p.m && !METS.includes(p.m)) warn('products', p.id, `métal inconnu « ${p.m} » → vide`);
    if (p.s && !STN.includes(p.s)) warn('products', p.id, `pierre inconnue « ${p.s} » → vide`);
    if (p.status && !PUB.includes(p.status)) warn('products', p.id, `statut inconnu « ${p.status} » → Brouillon`);
    const stock = Math.trunc(toNum(p.stock) ?? 0);
    const ts = toIso(p.updated) || now;
    T.products.push({
      id: p.id, name: str(p.n).trim(), category: p.c, collection_id, ref,
      status: PUB.includes(p.status) ? p.status : 'Brouillon', price, stock: Math.max(stock, 0),
      description: str(p.desc), metal: METS.includes(p.m) ? p.m : null, stone: STN.includes(p.s) ? p.s : null,
      gold_title: str(p.tit), weight_g: str(p.w), carats: str(p.ct), dimensions: str(p.dim),
      certificate: str(p.cert), lead_time: str(p.delay), seo_title: str(p.seoT), seo_description: str(p.seoD),
      created_at: ts, updated_at: ts,
    });
    let pos = 0;
    for (const mid of [...new Set(p.photos || [])]) {
      if (!media(mid, 'products', p.id, 'photos')) continue;
      T.product_photos.push({ product_id: p.id, media_id: mid, position: pos++ });
    }
  }
  const product = (v, t, id, col) => {
    if (!v) return null;
    if (!T.products.some((x) => x.id === v)) { warn(t, id, `${col} : produit « ${v} » introuvable → ignoré`); return null; }
    return v;
  };

  // Accueil
  T.home_content = [{ id: 'home' }];
  for (const [k, target] of Object.entries(HOME_MAP)) {
    const v = (exp.home || {})[k];
    if (Array.isArray(target)) {
      const [col, kind] = target;
      T.home_content[0][col] = kind === 'media' ? media(v, 'home', 'home', col) : product(v, 'home', 'home', col);
    } else T.home_content[0][target] = str(v);
  }

  // Informations de la Maison
  const s = exp.settings || {};
  T.shop_settings = [{
    id: 'shop', name: str(s.name), tagline: str(s.tag), logo_media_id: media(s.logo, 'settings', 'shop', 'logo'),
    email: str(s.email), phone: str(s.tel), address: str(s.adr), hours: str(s.hor), instagram: str(s.ig),
    free_shipping_threshold: toNum(s.free), low_stock_threshold: Math.trunc(toNum(s.low) ?? 3),
    lead_time: str(s.delay), legal: str(s.legal),
  }];

  // Pages
  T.pages = (exp.pages || []).map((g) => ({
    id: g.id, title: str(g.title), intro: str(g.intro), body: str(g.body), hero_media_id: media(g.img, 'pages', g.id, 'img'),
    status: g.status === 'Brouillon' ? 'Brouillon' : 'Publié', seo_title: str(g.seoT), seo_description: str(g.seoD),
    updated_at: toIso(g.updated) || now,
  }));

  // Commandes
  T.orders = [];
  T.order_items = [];
  const nums = new Set();
  for (const o of exp.orders || []) {
    let num = str(o.num).trim();
    if (!num || nums.has(num)) { const n2 = `${num || 'VEL'}-${o.id}`; warn('orders', o.id, `numéro « ${num} » vide ou en double → ${n2}`); num = n2; }
    nums.add(num);
    if (!OS.includes(o.status)) warn('orders', o.id, `statut inconnu « ${o.status} » → En attente`);
    const items = o.items || [];
    const sum = items.reduce((a, i) => a + (toNum(i.pr) ?? 0) * (toNum(i.q) ?? 1), 0);
    const total = toNum(o.total) ?? sum;
    if (Math.abs(total - sum) > 0.01) warn('orders', o.id, `total ${total} ≠ somme des lignes ${sum} (total conservé)`);
    T.orders.push({
      id: o.id, num, customer_name: str(o.name), customer_email: str(o.email), city: str(o.city), country: str(o.country),
      total, status: OS.includes(o.status) ? o.status : 'En attente', tracking: str(o.track), internal_note: str(o.note),
      stock_applied: true, // commandes historiques : le stock saisi dans l'admin en tient déjà compte
      created_at: toIso(o.date) || now,
    });
    for (const i of items) {
      T.order_items.push({
        order_id: o.id, product_id: productIds.has(i.pid) ? i.pid : null, name: str(i.n), category: str(i.c),
        metal: str(i.m), size: str(i.s), quantity: Math.max(Math.trunc(toNum(i.q) ?? 1), 1), unit_price: toNum(i.pr) ?? 0,
      });
      if (i.pid && !productIds.has(i.pid)) warn('orders', o.id, `produit « ${i.pid} » supprimé depuis → ligne conservée sans lien`);
    }
  }

  // Demandes sur mesure
  T.custom_requests = (exp.custom || []).map((c) => {
    if (!CS.includes(c.status)) warn('custom', c.id, `statut inconnu « ${c.status} » → Nouvelle`);
    return {
      id: c.id, customer_name: str(c.name), customer_email: str(c.email), piece_type: str(c.type), metal: str(c.metal),
      stone: str(c.stone), budget: str(c.budget), brief: str(c.brief), status: CS.includes(c.status) ? c.status : 'Nouvelle',
      quote: toNum(c.quote), internal_note: str(c.note), created_at: toIso(c.date) || now,
    };
  });

  // Statistiques
  const st = exp.stats || {};
  T.stats_visits = (st.visits || []).filter((x) => x && x.d).map((x) => ({ day: x.d, visits: Math.trunc(toNum(x.v) ?? 0) }));
  T.stats_breakdown = [
    ...Object.entries(st.sources || {}).map(([label, v]) => ({ kind: 'source', label, visits: Math.trunc(toNum(v) ?? 0) })),
    ...Object.entries(st.devices || {}).map(([label, v]) => ({ kind: 'device', label, visits: Math.trunc(toNum(v) ?? 0) })),
  ];

  return { tables: T, warnings, errors };
}

// ── Fichiers images : <id>.<ext> dans le dossier --media ──────
function scanMedia(dir) {
  const out = {};
  if (!dir) return out;
  for (const f of fs.readdirSync(dir)) {
    const ext = path.extname(f).slice(1).toLowerCase();
    if (!MIME[ext]) continue;
    const id = path.basename(f, path.extname(f));
    out[id] = { abs: path.join(dir, f), storagePath: `${id}.${ext}`, mime: MIME[ext] };
  }
  return out;
}

// ── Écriture dans Supabase ────────────────────────────────────
async function apply(T, mediaFiles) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis avec --apply');
  const { createClient } = await import('@supabase/supabase-js');
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
  const ok = (r, ctx) => { if (r.error) throw new Error(`${ctx} : ${r.error.message}`); };
  const upsert = async (table, rows, onConflict) => {
    for (const c of chunk(rows, 500)) ok(await sb.from(table).upsert(c, { onConflict }), `upsert ${table}`);
    console.log(`  ✓ ${table} : ${rows.length}`);
  };
  const replaceChildren = async (table, fk, parentIds, rows) => {
    for (const ids of chunk(parentIds, 100)) ok(await sb.from(table).delete().in(fk, ids), `delete ${table}`);
    for (const c of chunk(rows, 500)) ok(await sb.from(table).insert(c), `insert ${table}`);
    console.log(`  ✓ ${table} : ${rows.length}`);
  };

  for (const m of T.media) {
    const f = mediaFiles[m.id];
    if (!f) continue;
    ok(await sb.storage.from('media').upload(f.storagePath, fs.readFileSync(f.abs), { contentType: f.mime, upsert: true }), `upload ${f.storagePath}`);
  }
  await upsert('media', T.media, 'id');
  await upsert('collections', T.collections, 'id');
  await upsert('products', T.products, 'id');
  await replaceChildren('product_photos', 'product_id', T.products.map((p) => p.id), T.product_photos);
  await upsert('home_content', T.home_content, 'id');
  await upsert('shop_settings', T.shop_settings, 'id');
  await upsert('pages', T.pages, 'id');
  await upsert('orders', T.orders, 'id');
  await replaceChildren('order_items', 'order_id', T.orders.map((o) => o.id), T.order_items);
  await upsert('custom_requests', T.custom_requests, 'id');
  await upsert('stats_visits', T.stats_visits, 'day');
  await upsert('stats_breakdown', T.stats_breakdown, 'kind,label');
  const r = await sb.rpc('fn_sync_order_sequence');
  ok(r, 'fn_sync_order_sequence');
  console.log(`  ✓ compteur de commandes recalé (dernier numéro : ${r.data})`);
}

// ── Programme principal ───────────────────────────────────────
async function main() {
  const a = process.argv.slice(2);
  const opt = (n, d) => (a.includes(`--${n}`) ? a[a.indexOf(`--${n}`) + 1] : d);
  const file = opt('file', 'veloria-export.json');
  const mediaDir = opt('media', null);
  const APPLY = a.includes('--apply');

  const exp = JSON.parse(fs.readFileSync(file, 'utf8'));
  const mediaFiles = scanMedia(mediaDir);
  const { tables, warnings, errors } = build(exp, mediaFiles);

  console.log(`\nMAISON VELORIA — migration ${APPLY ? 'RÉELLE' : 'À BLANC (rien n’est écrit)'}\n`);
  for (const [t, rows] of Object.entries(tables)) console.log(`  ${t.padEnd(18)} ${rows.length}`);
  console.log(`\n  Avertissements : ${warnings.length}   Erreurs bloquantes : ${errors.length}\n`);
  warnings.slice(0, 60).forEach((w) => console.log('  ⚠ ' + w));
  if (warnings.length > 60) console.log(`  … et ${warnings.length - 60} autres (voir migration-report.json)`);
  errors.forEach((e) => console.log('  ✗ ' + e));
  fs.writeFileSync('migration-report.json', JSON.stringify({ counts: Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, v.length])), warnings, errors }, null, 2));

  if (!APPLY) return console.log('\nPour écrire dans Supabase : relancer avec --apply\n');
  if (errors.length) { console.error('\nImport annulé : corrigez les erreurs ci-dessus dans l’admin puis réexportez.\n'); process.exit(1); }
  console.log('Écriture dans Supabase…');
  await apply(tables, mediaFiles);
  console.log('\nTerminé.\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch((e) => { console.error('\nÉchec : ' + e.message + '\n'); process.exit(1); });
}
