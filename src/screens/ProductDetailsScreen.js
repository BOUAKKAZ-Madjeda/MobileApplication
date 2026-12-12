import React from 'react';
import { Text, View, ScrollView, TouchableOpacity, Share } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Screen from '../components/Screen';
import StockBadge from '../components/StockBadge';
import { useShop } from '../context/ShopContext';
import { formatPrice, getId, getImage, getStock } from '../utils/format';
import { notify } from '../utils/notify';
import { globalStyles, COLORS } from '../styles';

// الأيقونات (بدلي الأسماء هنا إذا ملفاتك مختلفة)
const ICONS = {
  cart: require('../../assets/shopping-bag.png'),
  wishlist: require('../../assets/whishlist-icon.png'),
  share: require('../../assets/share-icon.png'),
};

export default function ProductDetailsScreen({ route }) {
  const { product } = route.params || {};
  const { requestAddToCart, cart, toggleWishlist, isWishlisted } = useShop();

  if (!product) {
    return (
      <Screen>
        <Text style={globalStyles.emptyText}>Product not found.</Text>
      </Screen>
    );
  }

  const id = getId(product);
  const stock = getStock(product);
  const inCart = cart.find((i) => getId(i) === id)?.quantity || 0;
  const outOfStock = stock !== null && stock - inCart <= 0;
  const wishlisted = isWishlisted(id);

  const handleAdd = () => requestAddToCart(product);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${product.name} - ${formatPrice(product.price)}\n${product.description || ''}\n\nFound on CarTify`,
      });
    } catch (e) {
      console.warn('Share failed', e);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 16 }} showsVerticalScrollIndicator={false}>
        <View style={globalStyles.card}>
          <Image
            source={{ uri: getImage(product) }}
            style={{ width: '100%', height: 240, borderRadius: 12, marginBottom: 16, backgroundColor: COLORS.inputBackground }}
            contentFit="cover"
            transition={250}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Text style={[globalStyles.productName, { fontSize: 22, flex: 1, marginRight: 10 }]}>
              {product.name || 'Product Details'}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              {/* Wishlist: أيقونة واحدة، اللون يفرق بين مفضل وغير مفضل */}
              <TouchableOpacity
                onPress={() => toggleWishlist(product)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Image
                  source={ICONS.wishlist}
                  style={{ width: 26, height: 26 }}
                  contentFit="contain"
                  tintColor={wishlisted ? '#ef4444' : COLORS.textMuted}
                />
              </TouchableOpacity>

              
              <TouchableOpacity onPress={handleShare} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Image
                  source={ICONS.share}
                  style={{ width: 26, height: 26 }}
                  contentFit="contain"
                  tintColor={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[globalStyles.productPrice, { fontSize: 20, marginTop: 6 }]}>
            {formatPrice(product.price)}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <StockBadge product={product} />
            {product.category ? (
              <View
                style={{
                  backgroundColor: '#8b5cf61f',
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 6,
                  marginTop: 4,
                }}
              >
                <Text style={{ color: COLORS.textAccent, fontSize: 11, fontWeight: 'bold' }}>
                  {product.category}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={[globalStyles.sectionTitle, { fontSize: 16, marginTop: 18, marginBottom: 6 }]}>
            Description
          </Text>
          <Text style={[globalStyles.productDescription, { fontSize: 14, lineHeight: 21 }]}>
            {product.description || 'No description available for this product.'}
          </Text>

          <TouchableOpacity
            style={[
              globalStyles.primaryButton,
              {
                height: 52,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 10,
                marginTop: 20,
              },
              outOfStock && { backgroundColor: COLORS.inputBorder },
            ]}
            onPress={handleAdd}
            disabled={outOfStock}
          >
            {!outOfStock && (
              <Image
                source={ICONS.cart}
                style={{ width: 24, height: 24 }}
                contentFit="contain"
                tintColor="#fff"
              />
            )}
            <Text style={[globalStyles.primaryButtonText, { fontSize: 16 }]}>
             {stock !== null && stock <= 0 ? 'Out of stock' : outOfStock ? 'All units are in your cart' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}