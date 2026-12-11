// WarungKu tests — run: node tests/run-tests.js
const assert = require('assert');
const C = require('../src/core');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('PASS', name); }
  catch (e) { fail++; console.log('FAIL', name, '—', e.message); }
}

t('rupiah formats Indonesian', () => assert.strictEqual(C.rupiah(17500), 'Rp17.500'));
t('addProduct rejects empty name / bad price', () => {
  const r = C.addProduct([], { name: '', price: 0, stock: 1 });
  assert.ok(r.errors.length >= 2);
});
t('addProduct stores valid product', () => {
  const r = C.addProduct([], { name: 'Gula', price: 17500, stock: 10 });
  assert.strictEqual(r.errors.length, 0);
  assert.strictEqual(r.products.length, 1);
  assert.strictEqual(r.products[0].lowStockAt, 5);
});
t('lowStockProducts flags stock <= threshold', () => {
  const { products } = C.addProduct([], { name: 'Minyak', price: 38000, stock: 4 });
  assert.strictEqual(C.lowStockProducts(products).length, 1);
});
t('buildOrder totals correctly and rejects over-stock', () => {
  const { products } = C.addProduct([], { name: 'Gula', price: 10000, stock: 2 });
  const ok = C.buildOrder(products, [{ productId: products[0].id, qty: 2 }], 'Ratna');
  assert.strictEqual(ok.order.total, 20000);
  assert.strictEqual(ok.order.status, 'Baru');
  const bad = C.buildOrder(products, [{ productId: products[0].id, qty: 3 }], 'Ratna');
  assert.ok(bad.errors.length > 0);
});
t('orderToWhatsAppText builds one tidy wa.me message', () => {
  const { products } = C.addProduct([], { name: 'Gula', price: 10000, stock: 5 });
  const { order } = C.buildOrder(products, [{ productId: products[0].id, qty: 2 }], 'Ratna');
  const w = C.orderToWhatsAppText(order, 'Warung Bu Ratna', '6281234567890');
  assert.ok(w.url.startsWith('https://wa.me/6281234567890?text='));
  assert.ok(w.text.includes('Total: Rp20.000'));
  assert.ok(w.text.includes('Gula x2'));
});
t('setOrderStatus Baru->Disiapkan reduces stock once', () => {
  const { products } = C.addProduct([], { name: 'Gula', price: 10000, stock: 5 });
  const { order } = C.buildOrder(products, [{ productId: products[0].id, qty: 2 }], 'Ratna');
  const r1 = C.setOrderStatus([order], products, order.id, 'Disiapkan');
  assert.strictEqual(r1.products[0].stock, 3);
  const r2 = C.setOrderStatus(r1.orders, r1.products, order.id, 'Selesai');
  assert.strictEqual(r2.products[0].stock, 3, 'stock must not drop twice');
  assert.strictEqual(r2.orders[0].status, 'Selesai');
});
t('draftDescription writes a usable draft', () => {
  const d = C.draftDescription('Gula Pasir 1 kg', 17500);
  assert.ok(d.includes('Gula Pasir 1 kg') && d.includes('Rp17.500'));
});
t('demo products are realistic rupiah data', () => {
  assert.strictEqual(C.DEMO_PRODUCTS.length, 16);
  assert.ok(C.DEMO_PRODUCTS.every(p => p.price > 0 && p.stock >= 0));
  assert.ok(C.DEMO_PRODUCTS.some(p => p.stock <= p.lowStockAt), 'at least one low-stock demo item');
  assert.ok(C.DEMO_PRODUCTS.every(p => p.photo && p.photo.startsWith('images/') && p.photo.endsWith('.jpg')), 'every demo item has a photo');
  assert.ok(C.DEMO_PRODUCTS.every(p => ['Kelontong', 'Makanan', 'Minuman'].includes(p.category)), 'every demo item has a category');
  assert.strictEqual(C.DEMO_PRODUCTS.filter(p => p.category === 'Makanan').length, 6);
  assert.strictEqual(C.DEMO_PRODUCTS.filter(p => p.category === 'Minuman').length, 4);
  assert.strictEqual(C.DEMO_PRODUCTS.filter(p => p.category === 'Kelontong').length, 6);
  const names = C.DEMO_PRODUCTS.map(p => p.name);
  for (const n of ['Nasi Ayam Goreng', 'Nasi Ikan Lele', 'Nasi Ikan Nila', 'Nasi Ayam Bakar', 'Sayur Lodeh', 'Sambal Terasi', 'Kopi Tubruk Panas', 'Es Teh Manis', 'Es Jeruk', 'Teh Hangat']) assert.ok(names.includes(n), 'missing menu: ' + n);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
