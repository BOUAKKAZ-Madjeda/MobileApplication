import React from 'react';
import { Text, View, FlatList, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import Screen from '../components/Screen';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { getId } from '../utils/format';
import { notify } from '../utils/notify';
import { globalStyles } from '../styles';

export default function WishlistScreen({ navigation }) {
  const { wishlist, toggleWishlist, requestAddToCart } = useShop();

  if (wishlist.length === 0) {
    return (
      <Screen edges={['left', 'right']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 56 }}>🤍</Text>
          <Text style={globalStyles.emptyText}>Your wishlist is empty</Text>
          <TouchableOpacity
            style={[globalStyles.primaryButton, { marginTop: 15, paddingHorizontal: 20 }]}
            onPress={() => navigation.navigate('Shop')}
          >
            <Text style={globalStyles.primaryButtonText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['left', 'right']}>
      <FlatList
        data={wishlist}
        keyExtractor={(item, index) => getId(item) || String(index)}
        contentContainerStyle={{ paddingVertical: 10 }}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            wishlisted
            onToggleWishlist={() => toggleWishlist(item)}
            onAddToCart={() => requestAddToCart(item)}
            onPress={() => navigation.navigate('ProductDetails', { product: item })}
          />
        )}
      />
    </Screen>
  );
}
