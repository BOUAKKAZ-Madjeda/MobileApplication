import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { COLORS, globalStyles } from '../styles';
import { formatPrice, getImage } from '../utils/format';

// نافذة: "تختار هذا المنتج؟" مع اختيار الكمية
export default function AddToCartModal({ visible, product, inCart = 0, maxQty = 99, onClose, onConfirm }) {
  const [qty, setQty] = useState(1);

  // كل مرة تفتح النافذة نبداو من 1
  useEffect(() => {
    if (visible) setQty(1);
  }, [visible, product]);

  if (!product) return null;

  const atMax = qty >= maxQty;
  const total = Number(product.price || 0) * qty;

  const stepButton = (label, onPress, disabled) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: COLORS.inputBackground,
        borderWidth: 1,
        borderColor: COLORS.inputBorder,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <Text style={{ color: COLORS.textMain, fontSize: 22, fontWeight: 'bold' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' }}>
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: COLORS.cardBackground,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            borderWidth: 1,
            borderColor: COLORS.border,
            padding: 20,
          }}
        >
          <Text style={[globalStyles.sectionTitle, { marginBottom: 14 }]}>Add this product to your cart?</Text>

          {/* المنتج */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <Image
              source={{ uri: getImage(product) }}
              style={{ width: 70, height: 70, borderRadius: 10, backgroundColor: COLORS.inputBackground }}
              contentFit="cover"
            />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={2} style={{ color: COLORS.textMain, fontWeight: 'bold', fontSize: 16 }}>
                {product.name}
              </Text>
              <Text style={{ color: COLORS.textAccent, fontWeight: 'bold', marginTop: 2 }}>
                {formatPrice(product.price)}
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 2 }}>
                Available: {maxQty >= 99 ? '—' : maxQty}
                {inCart > 0 ? `  •  ${inCart} already in your cart` : ''}
              </Text>
            </View>
          </View>

          {/* الكمية */}
          <Text style={{ color: COLORS.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 8 }}>Quantity</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
            {stepButton('−', () => setQty((q) => Math.max(1, q - 1)), qty <= 1)}
            <Text style={{ color: COLORS.textMain, fontSize: 26, fontWeight: 'bold', minWidth: 40, textAlign: 'center' }}>
              {qty}
            </Text>
            {stepButton('+', () => setQty((q) => Math.min(maxQty, q + 1)), atMax)}
          </View>
          {atMax && maxQty < 99 && (
            <Text style={{ color: '#fcd34d', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
              Maximum available quantity
            </Text>
          )}

          {/* المجموع */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, marginBottom: 14 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>Total</Text>
            <Text style={{ color: COLORS.textAccent, fontSize: 18, fontWeight: 'bold' }}>{formatPrice(total)}</Text>
          </View>

          <TouchableOpacity
            style={[globalStyles.primaryButton, { height: 50, justifyContent: 'center' }]}
            onPress={() => onConfirm(qty)}
          >
            <Text style={[globalStyles.primaryButtonText, { fontSize: 15 }]}>
              Add {qty} to cart
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', marginTop: 14, paddingVertical: 6 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>No, cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}