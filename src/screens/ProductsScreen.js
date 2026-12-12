import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, View, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import API from '../api/axios';
import Screen from '../components/Screen';
import ProductCard from '../components/ProductCard';
import DropdownMenu from '../components/DropdownMenu';
import SkeletonList from '../components/SkeletonCard';
import SpinningHourglass from '../components/SpinningHourglass';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { getErrorMessage } from '../utils/errors';
import { getId } from '../utils/format';
import { notify } from '../utils/notify';
import { globalStyles, COLORS } from '../styles';

const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'asc', label: 'Price: low to high' },
  { value: 'desc', label: 'Price: high to low' },
];

export default function ProductsScreen({ navigation }) {
  const { user } = useAuth();
  const { requestAddToCart, toggleWishlist, isWishlisted } = useShop();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [slow, setSlow] = useState(false); // السيرفر ينعس؟
  const loadedOnce = useRef(false);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');

  // silent = تحديث بلا skeleton ولا spinner
  const fetchProducts = useCallback(async (isRefresh = false, silent = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else if (!silent) setLoading(true);
      setError(null);

      const response = await API.get('/products');
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      if (!silent) setError(getErrorMessage(err, 'Failed to load products'));
    } finally {
      loadedOnce.current = true;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // أول تحميل
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // كل مرة نرجعو لهذا التبويب (مثلا بعد طلب) نحدثو المخزون بصمت
  useFocusEffect(
    useCallback(() => {
      if (loadedOnce.current) fetchProducts(false, true);
    }, [fetchProducts])
  );

  // إذا التحميل طوّل أكثر من 6 ثواني نبينو رسالة "السيرفر راه يفيق"
  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return undefined;
    }
    const t = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(t);
  }, [loading]);

  const categoryOptions = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return [
      { value: 'All', label: `All categories (${products.length})` },
      ...Object.keys(counts).map((c) => ({ value: c, label: `${c} (${counts[c]})` })),
    ];
  }, [products]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchSearch =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (sort === 'asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [products, search, category, sort]);

  const renderBody = () => {
    if (loading) {
      return (
        <View>
          {slow && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                marginBottom: 12,
              }}
            >
              <SpinningHourglass />
              <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>
                The server is waking up, this can take up to a minute
              </Text>
            </View>
          )}
          <SkeletonList />
        </View>
      );
    }

    if (error && products.length === 0) {
      return (
        <View style={{ alignItems: 'center', marginTop: 30 }}>
          <View style={[globalStyles.errorBox, { alignSelf: 'stretch' }]}>
            <Text style={[globalStyles.errorText, { textAlign: 'center' }]}>{error}</Text>
          </View>
          <TouchableOpacity
            style={[globalStyles.primaryButton, { paddingHorizontal: 24 }]}
            onPress={() => fetchProducts()}
          >
            <Text style={globalStyles.primaryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <FlatList
        data={visible}
        keyExtractor={(item, index) => getId(item) || String(index)}
        refreshing={refreshing}
        onRefresh={() => fetchProducts(true)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <Text style={globalStyles.emptyText}>
            {products.length === 0 ? 'No products available at the moment.' : 'No products match your search.'}
          </Text>
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            wishlisted={isWishlisted(getId(item))}
            onToggleWishlist={() => toggleWishlist(item)}
            onAddToCart={() => requestAddToCart(item)}
            onPress={() => navigation.navigate('ProductDetails', { product: item })}
          />
        )}
      />
    );
  };

  return (
    <Screen edges={['left', 'right']}>
      <Text style={{ color: COLORS.textMuted, marginBottom: 10 }}>
        Welcome, <Text style={{ color: COLORS.textMain, fontWeight: 'bold' }}>{user?.name || 'Customer'}</Text>
      </Text>

      <TextInput
        style={[globalStyles.input, { marginBottom: 10 }]}
        placeholder="🔍 Search products..."
        placeholderTextColor={COLORS.textMuted}
        value={search}
        onChangeText={setSearch}
        returnKeyType="search"
      />

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <DropdownMenu
          style={{ flex: 1 }}
          label="Category"
          value={category}
          options={categoryOptions}
          onSelect={setCategory}
        />
        <DropdownMenu
          style={{ flex: 1 }}
          label="Sort by"
          value={sort}
          options={SORT_OPTIONS}
          onSelect={setSort}
        />
      </View>

      {renderBody()}
    </Screen>
  );
}