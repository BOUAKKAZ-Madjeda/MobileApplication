import React, { useCallback, useMemo, useState } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect } from '@react-navigation/native';
import API from '../api/axios';
import Screen from '../components/Screen';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getId, getImage, getStock, hasOwnerField, isOwnedBy } from '../utils/format';
import { globalStyles, COLORS } from '../styles';

// الأيقونات (بدلي الأسماء هنا إذا ملفاتك مختلفة)
const ICONS = {
  addProduct: require('../../assets/add-product.png'),
  products: require('../../assets/products-icon.png'),
};

const AMBER = '#fcd34d';
const RED = '#fca5a5';

// يبني محتوى النافذة حسب المربع اللي ضغطتي عليه
function buildDetail(type, products) {
  const stockOf = (p) => getStock(p) || 0;

  if (type === 'products') {
    return {
      title: 'My products',
      summary: `${products.length} product${products.length === 1 ? '' : 's'}`,
      empty: "You haven't added any products yet.",
      rows: products.map((p) => ({
        product: p,
        sub: p.category || 'General',
        right: formatPrice(p.price),
        color: COLORS.textAccent,
      })),
    };
  }

  if (type === 'units') {
    const total = products.reduce((s, p) => s + stockOf(p), 0);
    return {
      title: 'Units in stock',
      summary: `Total: ${total} unit${total === 1 ? '' : 's'}`,
      empty: 'No products yet.',
      rows: [...products]
        .sort((a, b) => stockOf(b) - stockOf(a))
        .map((p) => ({
          product: p,
          sub: p.category || 'General',
          right: stockOf(p) <= 0 ? 'Out of stock' : `${stockOf(p)} units`,
          color: stockOf(p) <= 0 ? RED : COLORS.textAccent,
        })),
    };
  }

  if (type === 'low') {
    const low = products.filter((p) => getStock(p) !== null && getStock(p) <= 5);
    return {
      title: 'Low stock (≤ 5)',
      summary: `${low.length} product${low.length === 1 ? '' : 's'} need restocking`,
      empty: 'No products are running low 🎉',
      rows: [...low]
        .sort((a, b) => stockOf(a) - stockOf(b))
        .map((p) => ({
          product: p,
          sub: p.category || 'General',
          right: stockOf(p) <= 0 ? 'Out of stock' : `${stockOf(p)} left`,
          color: stockOf(p) <= 0 ? RED : AMBER,
        })),
    };
  }

  // value
  const value = (p) => Number(p.price || 0) * stockOf(p);
  const total = products.reduce((s, p) => s + value(p), 0);
  return {
    title: 'Inventory value',
    summary: `Total: ${formatPrice(total)}`,
    empty: 'No products yet.',
    rows: [...products]
      .sort((a, b) => value(b) - value(a))
      .map((p) => ({
        product: p,
        sub: `${formatPrice(p.price)} × ${stockOf(p)}`,
        right: formatPrice(value(p)),
        color: COLORS.textAccent,
      })),
  };
}

export default function SellerDashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [tracked, setTracked] = useState(true);
  const [detail, setDetail] = useState(null); // 'products' | 'units' | 'low' | 'value' | null

  // نعاود نجيبو المنتجات كل مرة نرجعو للشاشة (بعد إضافة/تعديل/حذف/طلب)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setFailed(false);
          const { data } = await API.get('/products');
          const all = Array.isArray(data) ? data : [];

          const isTracked = hasOwnerField(all);
          // إذا الباكاند ما يحفظش البائع، الإحصائيات تخص كل المنتجات
          const mine = isTracked ? all.filter((p) => isOwnedBy(p, user)) : all;

          if (active) {
            setTracked(isTracked);
            setProducts(mine);
          }
        } catch (e) {
          console.error(e);
          if (active) setFailed(true);
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [user])
  );

  
  const stats = useMemo(() => {
    const totalStock = products.reduce((s, p) => s + (getStock(p) || 0), 0);
    const lowStock = products.filter((p) => getStock(p) !== null && getStock(p) <= 5).length;
    const value = products.reduce((s, p) => s + Number(p.price || 0) * (getStock(p) || 0), 0);
    return { count: products.length, totalStock, lowStock, value };
  }, [products]);

  const detailData = useMemo(
    () => (detail ? buildDetail(detail, products) : null),
    [detail, products]
  );

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => logout() },
    ]);
  };


  const statBox = (type, value, label, color = COLORS.textAccent) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => setDetail(type)}
      style={[globalStyles.card, { flex: 1, padding: 14, alignItems: 'center' }]}
    >
      <Text style={{ color, fontSize: 20, fontWeight: 'bold' }}>{value}</Text>
      <Text style={{ color: COLORS.textMuted, fontSize: 11, marginTop: 2, textAlign: 'center' }}>{label}</Text>
      <Text style={{ color: COLORS.textMuted, fontSize: 10, marginTop: 6 }}>Details ›</Text>
    </TouchableOpacity>
  );


  const menuButton = (icon, label, onPress) => (
    <TouchableOpacity
      style={[
        globalStyles.card,
        {
          marginBottom: 15,
          padding: 18,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
        },
      ]}
      onPress={onPress}
    >
      <Image source={icon} style={{ width: 24, height: 24 }} contentFit="contain" tintColor={COLORS.textAccent} />
      <Text style={{ color: COLORS.textAccent, fontSize: 16, fontWeight: 'bold' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <View style={{ marginTop: 14, marginBottom: 18 }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: COLORS.textMain }}>
          Welcome, {user?.name || user?.email || 'Seller'}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 20 }} />
      ) : failed ? (
        <Text style={{ color: COLORS.errorText, marginBottom: 16 }}>Couldn't load your statistics.</Text>
      ) : (
        <View style={{ marginBottom: 18, gap: 10 }}>
          {!tracked && (
            <Text style={{ color: AMBER, fontSize: 12 }}>
              ⚠️ The server doesn't record product owners, so these stats cover all products.
            </Text>
          )}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {statBox('products', stats.count, 'Products')}
            {statBox('units', stats.totalStock, 'Units in stock')}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {statBox('low', stats.lowStock, 'Low stock (≤ 5)', stats.lowStock ? AMBER : COLORS.textAccent)}
            {statBox('value', formatPrice(stats.value), 'Inventory value')}
          </View>
        </View>
      )}

      {menuButton(ICONS.addProduct, 'Add New Product', () => navigation.navigate('AddProduct'))}
      {menuButton(ICONS.products, 'My Products & Management', () => navigation.navigate('MyProducts'))}
      {menuButton(ICONS.products, 'Customer Orders', () => navigation.navigate('SellerOrders'))}

      <TouchableOpacity
        style={{ marginTop: 'auto', padding: 15, alignItems: 'center', backgroundColor: COLORS.errorBg, borderRadius: 8 }}
        onPress={handleLogout}
      >
        <Text style={{ color: COLORS.errorText, fontSize: 15, fontWeight: 'bold' }}>Sign Out</Text>
      </TouchableOpacity>

 
      <Modal visible={!!detail} transparent animationType="slide" onRequestClose={() => setDetail(null)}>
        <Pressable onPress={() => setDetail(null)} style={{ flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' }}>
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: COLORS.cardBackground,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              borderWidth: 1,
              borderColor: COLORS.border,
              maxHeight: '80%',
              paddingTop: 18,
            }}
          >
            {detailData && (
              <>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingHorizontal: 20,
                  }}
                >
                  <Text style={[globalStyles.sectionTitle, { marginBottom: 0 }]}>{detailData.title}</Text>
                  <TouchableOpacity onPress={() => setDetail(null)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Text style={{ color: COLORS.textMuted, fontSize: 20 }}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={{ color: COLORS.textAccent, fontWeight: 'bold', paddingHorizontal: 20, marginTop: 6 }}>
                  {detailData.summary}
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 11, paddingHorizontal: 20, marginBottom: 6 }}>
                  Tap a product to edit it
                </Text>

                <FlatList
                  data={detailData.rows}
                  keyExtractor={(r, i) => getId(r.product) || String(i)}
                  contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
                  ListEmptyComponent={
                    <Text style={[globalStyles.emptyText, { marginTop: 24 }]}>{detailData.empty}</Text>
                  }
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        setDetail(null);
                        navigation.navigate('AddProduct', { product: item.product });
                      }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingVertical: 10,
                        borderBottomWidth: 1,
                        borderBottomColor: COLORS.border,
                        gap: 12,
                      }}
                    >
                      <Image
                        source={{ uri: getImage(item.product) }}
                        style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: COLORS.inputBackground }}
                        contentFit="cover"
                      />
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={{ color: COLORS.textMain, fontWeight: 'bold', fontSize: 14 }}>
                          {item.product.name}
                        </Text>
                        <Text numberOfLines={1} style={{ color: COLORS.textMuted, fontSize: 12 }}>
                          {item.sub}
                        </Text>
                      </View>
                      <Text style={{ color: item.color, fontWeight: 'bold', fontSize: 13 }}>{item.right}</Text>
                    </TouchableOpacity>
                  )}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}