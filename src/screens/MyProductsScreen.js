import React, { useCallback, useState } from 'react';
import { Text, View, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect } from '@react-navigation/native';
import API from '../api/axios';
import Screen from '../components/Screen';
import SkeletonList from '../components/SkeletonCard';
import StockBadge from '../components/StockBadge';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';
import {
  formatPrice,
  getId,
  getImage,
  hasOwnerField,
  isOwnedBy,
  isOwnerKey,
} from '../utils/format';
import { globalStyles, COLORS } from '../styles';

export default function MyProductsScreen({ navigation }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [tracked, setTracked] = useState(true); // هل الباكاند يحفظ البائع؟
  const [debugText, setDebugText] = useState(null);

  const fetchMyProducts = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        setError(null);

        const { data } = await API.get('/products');
        const all = Array.isArray(data) ? data : [];

        const isTracked = hasOwnerField(all);
        setTracked(isTracked);

        // إذا الباكاند ما يحفظش البائع، نعرضو الكل مع تنبيه
        const mine = isTracked ? all.filter((p) => isOwnedBy(p, user)) : all;
        setProducts(mine);

        // تشخيص على الشاشة: المنتجات فيها حقل مالك لكن ما تطابقش حسابك
        if (isTracked && mine.length === 0 && all.length > 0) {
          const latest = all[all.length - 1];
          const ownerFields = Object.keys(latest)
            .filter(isOwnerKey)
            .map((k) => `${k} = ${JSON.stringify(latest[k])}`)
            .join('\n');
          setDebugText(
            `my account: id=${user?.id} _id=${user?._id} email=${user?.email}\n` +
              `latest product fields:\n${ownerFields || '(none)'}`
          );
        } else {
          setDebugText(null);
        }
      } catch (err) {
        console.error(err);
        setError(getErrorMessage(err, 'Failed to load your products'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  // يتحدث كل مرة نرجعو للشاشة (بعد إضافة أو تعديل)
  useFocusEffect(
    useCallback(() => {
      fetchMyProducts();
      const timer = setInterval(() => fetchMyProducts(), 20000);
      return () => clearInterval(timer);
    }, [fetchMyProducts])
  );

  const handleDelete = (productId, name) => {
    Alert.alert('Confirm Deletion', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await API.delete(`/products/${productId}`);
            setProducts((prev) => prev.filter((p) => getId(p) !== productId));
          } catch (err) {
            console.error(err);
            Alert.alert('Error', getErrorMessage(err, 'Failed to delete product'));
          }
        },
      },
    ]);
  };

  const smallButton = (label, bg, color, onPress) => (
    <TouchableOpacity
      style={{ backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, alignItems: 'center' }}
      onPress={onPress}
    >
      <Text style={{ color, fontSize: 12, fontWeight: 'bold' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Screen>
      {!loading && !tracked && (
        <View style={[globalStyles.errorBox, { marginTop: 10, backgroundColor: '#f59e0b26' }]}>
          <Text style={{ color: '#fcd34d', fontSize: 12 }}>
            ⚠️ The server doesn't record who added each product, so all products are shown here.
          </Text>
        </View>
      )}

      {!loading && debugText && (
        <View style={[globalStyles.errorBox, { marginTop: 10 }]}>
          <Text style={{ color: COLORS.errorText, fontSize: 11, fontWeight: 'bold' }}>
            DEBUG: products exist but none match your account
          </Text>
          <Text selectable style={{ color: COLORS.errorText, fontSize: 11, marginTop: 4 }}>
            {debugText}
          </Text>
        </View>
      )}

      {loading ? (
        <View style={{ marginTop: 12 }}>
          <SkeletonList count={4} />
        </View>
      ) : error && products.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 30 }}>
          <View style={[globalStyles.errorBox, { alignSelf: 'stretch' }]}>
            <Text style={[globalStyles.errorText, { textAlign: 'center' }]}>{error}</Text>
          </View>
          <TouchableOpacity
            style={[globalStyles.primaryButton, { paddingHorizontal: 24 }]}
            onPress={() => fetchMyProducts()}
          >
            <Text style={globalStyles.primaryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item, index) => getId(item) || String(index)}
          refreshing={refreshing}
          onRefresh={() => fetchMyProducts(true)}
          contentContainerStyle={{ paddingVertical: 12 }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 20 }}>
              <Text style={globalStyles.emptyText}>You haven't added any products yet.</Text>
              <TouchableOpacity
                style={[globalStyles.primaryButton, { marginTop: 15, paddingHorizontal: 20 }]}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Text style={globalStyles.primaryButtonText}>➕ Add your first product</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <View style={globalStyles.productCard}>
              <Image source={{ uri: getImage(item) }} style={globalStyles.productImage} contentFit="cover" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={globalStyles.productName} numberOfLines={1}>{item.name}</Text>
                <Text style={globalStyles.productPrice}>{formatPrice(item.price)}</Text>
                <StockBadge product={item} />
              </View>
              <View style={{ gap: 8 }}>
                {smallButton('Edit', '#8b5cf61f', COLORS.textAccent, () =>
                  navigation.navigate('AddProduct', { product: item })
                )}
                {smallButton('Delete', COLORS.errorBg, COLORS.errorText, () =>
                  handleDelete(getId(item), item.name)
                )}
              </View>
            </View>
          )}
        />
      )}
    </Screen>
  );
}