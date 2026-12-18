#!/usr/bin/env node
// Génère un export fictif au format de l'admin (mêmes données que « Charger les données de démonstration »)
// pour répéter la migration sans toucher à vos vraies données.
//   node scripts/make-demo-export.mjs [--with-defects] > demo-export.json
// --with-defects ajoute volontairement des anomalies pour vérifier que le contrôle les détecte.
import process from 'node:process';
const defects = process.argv.includes('--with-defects');
const METS = ['Or jaune', 'Or blanc', 'Or rose', 'Argent'], STN = ['Diamant', 'Saphir', 'Émeraude', 'Rubis', 'Sans pierre'];
const CS = ['Nouvelle', 'En cours', 'Devis envoyé', 'Terminée'];
let r = 7;
const R = () => (r = (r * 9301 + 49297) % 233280) / 233280, pick = (a) => a[Math.floor(R() * a.length)];
const days = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const P = [['Bague Solitaire Aurore', 'Bagues', 1180, 'Or jaune', 'Diamant'], ['Bague Double Écrin', 'Bagues', 1260, 'Or blanc', 'Saphir'], ['Bague Éclat Torsadé', 'Bagues', 980, 'Or jaune', 'Diamant'], ['Collier Pétale Précieux', 'Colliers', 1340, 'Or jaune', 'Émeraude'], ['Collier Trois Lueurs', 'Colliers', 1490, 'Or blanc', 'Diamant'], ['Collier Marquise', 'Colliers', 1120, 'Or jaune', 'Rubis'], ['Bracelet Jonc Étoilé', 'Bracelets', 1060, 'Or blanc', 'Diamant'], ['Bracelet Tennis Velours', 'Bracelets', 1580, 'Or blanc', 'Saphir'], ['Bracelet Fil d’Or', 'Bracelets', 890, 'Or jaune', 'Sans pierre'], ['Clous Serpentine', 'Boucles d’oreilles', 1220, 'Or blanc', 'Diamant'], ['Créoles Lumière', 'Boucles d’oreilles', 760, 'Argent', 'Rubis'], ['Pendants Aube', 'Boucles d’oreilles', 1390, 'Or jaune', 'Émeraude']]
  .map((a, i) => ({ id: 'p' + i, n: a[0], c: a[1], p: a[2], m: a[3], s: a[4], ref: 'VEL-' + (100 + i), stock: i % 5 == 0 ? 2 : 3 + Math.floor(R() * 10), status: i == 11 ? 'Brouillon' : 'Publié', desc: 'Pièce illustrative de démonstration.', photos: [] }));
const NM = [['Camille Laurent', 'Paris'], ['Sofia Marchetti', 'Milan'], ['Élise Moreau', 'Lyon'], ['Hugo Bernard', 'Bruxelles'], ['Inès Rossi', 'Rome'], ['Léa Fontaine', 'Genève'], ['Thomas Girard', 'Nice'], ['Nadia Haddad', 'Casablanca']];
const orders = [];
for (let i = 0; i < 40; i++) {
  const age = Math.floor(R() * 45), c = pick(NM), it = [...Array(1 + Math.floor(R() * 2))].map(() => { const p = pick(P); return { pid: p.id, n: p.n, c: p.c, m: p.m, s: 'Std', q: 1, pr: p.p }; });
  const tot = it.reduce((a, x) => a + x.pr * x.q, 0), stt = age < 3 ? 'En attente' : age < 7 ? pick(['Payée', 'Expédiée']) : R() < .07 ? 'Annulée' : 'Livrée';
  orders.push({ id: 'o' + i, num: 'VEL-' + (1001 + i), date: days(age), name: c[0], email: 'x' + i + '@exemple.com', city: c[1], country: 'Europe', items: it, total: tot, status: stt, track: stt == 'Expédiée' || stt == 'Livrée' ? 'TRK' + (900000 + i * 37) : '', note: '' });
}
const T = ['Bague', 'Collier', 'Bracelet', 'Boucles d’oreilles'];
const custom = [0, 1, 2, 3].map((i) => ({ id: 'c' + i, date: days(i * 4 + 1), name: NM[i][0], email: 'projet' + i + '@exemple.com', type: T[i], metal: pick(METS), stone: pick(STN), budget: '3 000 – 8 000 €', brief: 'Création inspirée d’un bijou de famille.', status: CS[i % 4], quote: '', note: '' }));
const collections = ['Aurélia', 'Solène', 'Maréa', 'Orsane'].map((name, i) => ({ id: 'k' + i, name, desc: '', cover: '', status: 'Publié', order: i }));
P.forEach((p, i) => { p.col = collections[i % 4].name; });
const exp = {
  version: 1, exportedAt: new Date().toISOString(), products: P, orders, custom, collections,
  media: [{ id: 'm1', name: 'logo.png', alt: 'Logo Maison Veloria', tag: 'Logo', date: new Date().toISOString(), size: 340000 }],
  pages: [{ id: 'maison', title: 'La Maison', intro: '', body: '', img: '', status: 'Publié', seoT: '', seoD: '', updated: new Date().toISOString() }],
  home: { hS: 'Haute Joaillerie', sP: 'p4' }, settings: { name: 'MAISON VELORIA', tag: 'Haute Joaillerie', logo: 'm1', free: 0, low: 3 },
  stats: { visits: [...Array(30)].map((_, i) => ({ d: days(29 - i), v: 180 + Math.floor(R() * 160) })), sources: { Recherche: 4200, Direct: 2600 }, devices: { Mobile: 6100, Ordinateur: 3300 } },
};
if (defects) {
  P[2].ref = P[1].ref;                 // référence en double
  P[3].col = 'Collection fantôme';     // collection inexistante
  P[4].photos = ['m1', 'm-inconnu'];   // une photo valide, une orpheline
  P[5].c = 'Montres';                  // catégorie invalide → erreur bloquante
  orders[0].total = 1;                 // total incohérent
  orders[1].items[0].pid = 'p-supprime'; // produit supprimé depuis
  exp.home.hI = 'm-inconnu';
}
console.log(JSON.stringify(exp, null, 2));
