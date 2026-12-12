import React from 'react';
import { Text, View } from 'react-native';
import { useShop } from '../context/ShopContext';
import { getId, getStock } from '../utils/format';

// شارة المخزون: "9 in stock" / "Only 3 left" / "Out of stock"
// الرقم = المخزون − اللي في سلتك
export default function StockBadge({ product }) {
  const { cart } = useShop();
  const stock = getStock(product);
  if (stock === null) return null;

  const id = getId(product);
  const inCart = cart.find((i) => getId(i) === id)?.quantity || 0;
  const remaining = Math.max(stock - inCart, 0);

  let label = `${remaining} in stock`;
  let bg = '#22c55e26';
  let color = '#86efac';

  if (stock <= 0) {
    label = 'Out of stock';
    bg = '#f8717126';
    color = '#fca5a5';
  } else if (remaining <= 0) {
    label = 'All units are in your cart';
    bg = '#f59e0b26';
    color = '#fcd34d';
  } else if (remaining <= 5) {
    label = `Only ${remaining} left`;
    bg = '#f59e0b26';
    color = '#fcd34d';
  }

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: bg,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        marginTop: 4,
      }}
    >
      <Text style={{ color, fontSize: 11, fontWeight: 'bold' }}>{label}</Text>
    </View>
  );
}