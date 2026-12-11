// WarungKu — core logic (framework-free, testable in Node and browser)
// Data model mirrors the Amplify Data (DynamoDB) schema in README:
// Product {id, name, price, stock, lowStockAt, desc, photo, createdAt}
// Order {id, items:[{productId,name,price,qty}], total, customerName, status, createdAt}
// Status flow: Baru -> Disiapkan -> Selesai
'use strict';

const LOW_STOCK_DEFAULT = 5;

function rupiah(n) {
  return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}

function newId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function validateProduct(p) {
  const errors = [];
  if (!p.name || !String(p.name).trim()) errors.push('Nama barang wajib diisi');
  if (!(Number(p.price) > 0)) errors.push('Harga harus lebih dari 0');
  if (!(Number(p.stock) >= 0)) errors.push('Stok tidak boleh negatif');
  return errors;
}

function addProduct(products, p) {
  const errors = validateProduct(p);
  if (errors.length) return { products, errors };
  const product = {
    id: newId('prd'),
    name: String(p.name).trim(),
    price: Number(p.price),
    stock: Number(p.stock),
    lowStockAt: Number(p.lowStockAt) || LOW_STOCK_DEFAULT,
    desc: String(p.desc || '').trim(),
    photo: p.photo || '',
    category: String(p.category || 'Kelontong'),
    createdAt: new Date().toISOString(),
  };
  return { products: [...products, product], product, errors: [] };
}

function lowStockProducts(products) {
  return products.filter(p => p.stock <= p.lowStockAt);
}

function buildOrder(products, cart, customerName) {
  // cart: [{productId, qty}]
  const errors = [];
  if (!cart.length) errors.push('Keranjang kosong');
  const items = [];
  for (const line of cart) {
    const p = products.find(x => x.id === line.productId);
    if (!p) { errors.push('Barang tidak ditemukan'); continue; }
    if (!(line.qty > 0)) { errors.push('Jumlah harus lebih dari 0'); continue; }
    if (line.qty > p.stock) { errors.push(`${p.name}: stok tersisa ${p.stock}`); continue; }
    items.push({ productId: p.id, name: p.name, price: p.price, qty: line.qty });
  }
  if (errors.length) return { errors };
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const order = {
    id: newId('ord'),
    items, total,
    customerName: String(customerName || 'Pelanggan').trim() || 'Pelanggan',
    status: 'Baru',
    createdAt: new Date().toISOString(),
  };
  return { order, errors: [] };
}

function orderToWhatsAppText(order, shopName, shopPhone) {
  const lines = [`Halo ${shopName}! Saya mau pesan:`, ''];
  for (const i of order.items) lines.push(`- ${i.name} x${i.qty} — ${rupiah(i.price * i.qty)}`);
  lines.push('', `Total: ${rupiah(order.total)}`, `Nama: ${order.customerName}`, `No. Pesanan: ${order.id}`);
  return { text: lines.join('\n'), url: `https://wa.me/${shopPhone}?text=${encodeURIComponent(lines.join('\n'))}` };
}

const NEXT_STATUS = { 'Baru': 'Disiapkan', 'Disiapkan': 'Selesai', 'Selesai': null };

function setOrderStatus(orders, products, orderId, status) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return { orders, products, errors: ['Pesanan tidak ditemukan'] };
  if (!['Baru', 'Disiapkan', 'Selesai'].includes(status)) return { orders, products, errors: ['Status tidak dikenal'] };
  // Stock decreases only once, when an order moves Baru -> Disiapkan (confirmed).
  let newProducts = products;
  if (order.status === 'Baru' && status === 'Disiapkan') {
    for (const item of order.items) {
      const p = products.find(x => x.id === item.productId);
      if (!p || p.stock < item.qty) return { orders, products, errors: [`Stok ${item.name} tidak cukup`] };
    }
    newProducts = products.map(p => {
      const item = order.items.find(i => i.productId === p.id);
      return item ? { ...p, stock: p.stock - item.qty } : p;
    });
  }
  const newOrders = orders.map(o => o.id === orderId ? { ...o, status } : o);
  return { orders: newOrders, products: newProducts, errors: [] };
}

// Bedrock helper (client-side draft only — real call goes through Amplify in prod).
// Deterministic local fallback so the feature works offline/demo without AWS keys.
function draftDescription(name, price) {
  const n = String(name || '').trim();
  if (!n) return '';
  return `${n} — tersedia di WarungKu, harga ${rupiah(price)} per item. Stok segar, siap dipesan lewat WhatsApp.`;
}

const DEMO_PRODUCTS = [
  // Kelontong
  { name: 'Gula Pasir 1 kg', price: 17500, stock: 12, lowStockAt: 5, desc: 'Gula pasir putih 1 kg, manis bersih untuk dapur sehari-hari.', photo: 'images/gula.jpg', category: 'Kelontong' },
  { name: 'Minyak Goreng 1 L', price: 38000, stock: 4, lowStockAt: 5, desc: 'Minyak goreng jernih 1 liter, cocok untuk menggoreng dan menumis.', photo: 'images/minyak.jpg', category: 'Kelontong' },
  { name: 'Telur Ayam 1 kg', price: 26000, stock: 20, lowStockAt: 5, desc: 'Telur ayam segar 1 kg, cangkang bersih, siap masak.', photo: 'images/telur.jpg', category: 'Kelontong' },
  { name: 'Beras 5 kg', price: 62000, stock: 8, lowStockAt: 3, desc: 'Beras pulen 5 kg, nasinya wangi dan tidak cepat basi.', photo: 'images/beras.jpg', category: 'Kelontong' },
  { name: 'Kopi Sachet (10 pcs)', price: 12000, stock: 3, lowStockAt: 5, desc: 'Kopi sachet isi 10, praktis diseduh pagi hari.', photo: 'images/kopi.jpg', category: 'Kelontong' },
  { name: 'Mie Instan (5 pcs)', price: 15000, stock: 25, lowStockAt: 5, desc: 'Mie instan isi 5 bungkus, rasa ayam bawang favorit.', photo: 'images/mie.jpg', category: 'Kelontong' },
  // Makanan (warung makan)
  { name: 'Nasi Ayam Goreng', price: 13000, stock: 20, lowStockAt: 5, desc: 'Nasi putih + ayam goreng renyah + lalapan + sambal.', photo: 'images/nasi-ayam-goreng.jpg', category: 'Makanan' },
  { name: 'Nasi Ikan Lele', price: 12000, stock: 15, lowStockAt: 5, desc: 'Nasi putih + lele goreng gurih + lalapan + sambal.', photo: 'images/nasi-lele.jpg', category: 'Makanan' },
  { name: 'Nasi Ikan Nila', price: 15000, stock: 12, lowStockAt: 5, desc: 'Nasi putih + nila goreng + lalapan + sambal.', photo: 'images/nasi-nila.jpg', category: 'Makanan' },
  { name: 'Nasi Ayam Bakar', price: 14000, stock: 10, lowStockAt: 5, desc: 'Nasi putih + ayam bakar manis gurih + lalapan + sambal.', photo: 'images/nasi-ayam-bakar.jpg', category: 'Makanan' },
  { name: 'Sayur Lodeh', price: 6000, stock: 18, lowStockAt: 5, desc: 'Sayur lodeh santan gurih, teman makan nasi.', photo: 'images/sayur-lodeh.jpg', category: 'Makanan' },
  { name: 'Sambal Terasi', price: 3000, stock: 30, lowStockAt: 5, desc: 'Sambal terasi pedas segar, diulek tiap pagi.', photo: 'images/sambal.jpg', category: 'Makanan' },
  // Minuman (warung makan)
  { name: 'Kopi Tubruk Panas', price: 5000, stock: 50, lowStockAt: 10, desc: 'Kopi tubruk panas, diseduh langsung saat dipesan.', photo: 'images/kopi-tubruk.jpg', category: 'Minuman' },
  { name: 'Es Teh Manis', price: 4000, stock: 50, lowStockAt: 10, desc: 'Es teh manis segar, pelepas dahaga.', photo: 'images/es-teh.jpg', category: 'Minuman' },
  { name: 'Es Jeruk', price: 4000, stock: 50, lowStockAt: 10, desc: 'Es jeruk segar, asam manis pelepas dahaga.', photo: 'images/es-jeruk.jpg', category: 'Minuman' },
  { name: 'Teh Hangat', price: 4000, stock: 50, lowStockAt: 10, desc: 'Teh hangat manis, diseduh langsung saat dipesan.', photo: 'images/teh-hangat.jpg', category: 'Minuman' },
];

const C = { rupiah, validateProduct, addProduct, lowStockProducts, buildOrder, orderToWhatsAppText, setOrderStatus, NEXT_STATUS, draftDescription, DEMO_PRODUCTS, LOW_STOCK_DEFAULT };

if (typeof module !== 'undefined') {
  module.exports = C;
}
if (typeof window !== 'undefined') {
  window.C = C;
}
