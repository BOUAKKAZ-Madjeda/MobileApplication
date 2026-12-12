import React from 'react';
import { Text, View, TouchableOpacity, Alert } from 'react-native';
import Screen from '../components/Screen';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { globalStyles, COLORS } from '../styles';
import useMyOrders from '../hooks/useMyOrders';
import { Image } from 'expo-image';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { wishlist, cartCount } = useShop();
  const { orders } = useMyOrders();

  const initial = (user?.name || user?.email || '?').charAt(0).toUpperCase();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const stat = (value, label) => (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: COLORS.textAccent, fontSize: 20, fontWeight: 'bold' }}>{value}</Text>
      <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>{label}</Text>
    </View>
  );

  return (
    <Screen edges={['left', 'right']}>
      <View style={[globalStyles.card, { alignItems: 'center', marginTop: 16 }]}>
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: 38,
            backgroundColor: COLORS.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 32, fontWeight: 'bold' }}>{initial}</Text>
        </View>
        <Text style={[globalStyles.productName, { fontSize: 20 }]}>{user?.name || 'Customer'}</Text>
        <Text style={{ color: COLORS.textMuted, marginBottom: 10 }}>{user?.email}</Text>
        <View
  style={{
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#8b5cf61f',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  }}
>
  {user?.role === 'seller' ? (
    <Text style={{ fontSize: 12 }}>📦</Text>
  ) : (
    <Image
      source={require('../../assets/shopping-bag.png')}
      style={{ width: 14, height: 14 }}
      contentFit="contain"
      tintColor={COLORS.textAccent}
    />
  )}
  <Text style={{ color: COLORS.textAccent, fontWeight: 'bold', fontSize: 12 }}>
    {user?.role === 'seller' ? 'Seller' : 'Customer'}
  </Text>
</View>

        <View style={{ flexDirection: 'row', marginTop: 20, width: '100%' }}>
          {stat(orders.length, 'Orders')}
          {stat(wishlist.length, 'Wishlist')}
        </View>
      </View>

      <TouchableOpacity
  style={[
    globalStyles.card,
    { marginTop: 14, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  ]}
  onPress={() => navigation.navigate('Orders')}
>
  <Image
    source={require('../../assets/order-icon.png')}
    style={{ width: 22, height: 22 }}
    contentFit="contain"
    tintColor={COLORS.textAccent}
  />
  <Text style={{ color: COLORS.textAccent, fontSize: 16, fontWeight: 'bold' }}>My Orders</Text>
</TouchableOpacity>

      <TouchableOpacity
        style={{ marginTop: 'auto', marginBottom: 16, padding: 15, alignItems: 'center', backgroundColor: COLORS.errorBg, borderRadius: 8 }}
        onPress={handleLogout}
      >
        <Text style={{ color: COLORS.errorText, fontSize: 15, fontWeight: 'bold' }}>Sign Out</Text>
      </TouchableOpacity>
    </Screen>
  );
}
