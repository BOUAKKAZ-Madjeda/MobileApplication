export const PLACEHOLDER_IMAGE = 'https://placehold.co/300x300/png';

// 3500 -> "3 500 DZD"
export const formatPrice = (value) => {
  const n = Math.round(Number(value) || 0);
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DZD`;
};

export const getId = (item) => {
  const id = item?.id || item?._id;
  return id ? String(id) : null;
};

export const getImage = (item) => item?.imageUrl || item?.image || PLACEHOLDER_IMAGE;

export const getStock = (product) => {
  if (product?.stock === undefined || product?.stock === null || product?.stock === '') return null;
  const n = Number(product.stock);
  return Number.isFinite(n) ? n : null;
};

// ---------- ملكية المنتج ----------
const OWNER_KEY = /seller|owner|user|created|vendor|author|merchant/i;

// اسم الحقل يشبه "مالك" (نستثني createdAt و updatedAt)
export const isOwnerKey = (key) => OWNER_KEY.test(key) && !/At$/.test(key);

// قيمة id من نص أو object (populate)
const extractId = (v) => {
  if (!v) return null;
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object') {
    const id = v._id || v.id || v.$oid;
    return id ? String(id) : null;
  }
  return null;
};

// هل هذا المنتج تاع هذا المستخدم؟
export const isOwnedBy = (product, user) => {
  const ids = [user?.id, user?._id, user?.userId].filter(Boolean).map(String);
  if (ids.length === 0 || !product) return false;

  return Object.keys(product).some((key) => {
    if (!isOwnerKey(key)) return false;
    const value = product[key];
    const candidate = extractId(value);
    if (candidate && ids.includes(candidate)) return true;
    return !!(value && typeof value === 'object' && user?.email && value.email === user.email);
  });
};

// هل الباكاند يحفظ مالك المنتج أصلاً؟ (كاين حقل seller/owner... في منتج واحد على الأقل)
export const hasOwnerField = (products) =>
  Array.isArray(products) &&
  products.some((p) => Object.keys(p || {}).some(isOwnerKey));