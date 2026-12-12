import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { globalStyles, COLORS } from '../styles';
import { useShop } from '../context/ShopContext';
import { formatPrice, getId, getImage, getStock } from '../utils/format';
import StockBadge from './StockBadge';

export default function ProductCard({ product, onPress, onAddToCart, wishlisted, onToggleWishlist }) {
  const { cart } = useShop();

  const stock = getStock(product);
  const inCart = cart.find((i) => getId(i) === getId(product))?.quantity || 0;
  const soldOut = stock !== null && stock <= 0;
  const allInCart = stock !== null && stock > 0 && inCart >= stock;
  const disabled = soldOut || allInCart;

  return (
    <TouchableOpacity style={globalStyles.productCard} activeOpacity={0.8} onPress={onPress}>
      <Image
        source={{ uri: getImage(product) }}
        style={globalStyles.productImage}
        contentFit="cover"
        transition={200}
      />

      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={globalStyles.productName} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={globalStyles.productDescription} numberOfLines={2}>
          {product.description}
        </Text>
        <Text style={globalStyles.productPrice}>{formatPrice(product.price)}</Text>
        <StockBadge product={product} />
      </View>

      <View style={{ alignItems: 'center', gap: 8 }}>
        <TouchableOpacity
          onPress={onToggleWishlist}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: 20 }}>{wishlisted ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[globalStyles.addButton, disabled && { backgroundColor: COLORS.inputBorder }]}
          onPress={onAddToCart}
          disabled={disabled}
        >
          <Text style={globalStyles.addButtonText}>
            {soldOut ? 'Sold out' : allInCart ? 'In cart' : 'Add'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}