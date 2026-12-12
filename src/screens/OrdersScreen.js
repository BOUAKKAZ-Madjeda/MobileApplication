import React from 'react';
import { Text, View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import useMyOrders from '../hooks/useMyOrders';
import { formatPrice } from '../utils/format';
import { globalStyles, COLORS } from '../styles';

const STATUS = {
  pending: { label: '⏳ Pending', bg: '#f59e0b26', color: '#fcd34d' },
  confirmed: { label: '✅ Confirmed', bg: '#22c55e26', color: '#86efac' },
  rejected: { label: '❌ Rejected', bg: '#f8717126', color: '#fca5a5' },
};
const PAYMENT_LABEL = {
  cash_on_delivery: 'Cash on delivery',
  card: 'Card',
  baridimob: 'BaridiMob',
};
const PAYMENT_STATUS = { pending: 'Payment pending', paid: 'Paid', refunded: 'Refunded' };

const Badge = ({ text, bg, color }) => (
  <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
    <Text style={{ color, fontSize: 11, fontWeight: 'bold' }}>{text}</Text>
  </View>
);

export default function OrdersScreen() {
  const { orders, loading, refreshing, error, reload } = useMyOrders();

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      </Screen>
    );
  }

  if (error && orders.length === 0) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', marginTop: 30 }}>
          <View style={[globalStyles.errorBox, { alignSelf: 'stretch' }]}>
            <Text style={[globalStyles.errorText, { textAlign: 'center' }]}>{error}</Text>
          </View>
          <TouchableOpacity
            style={[globalStyles.primaryButton, { paddingHorizontal: 24 }]}
            onPress={() => reload()}
          >
            <Text style={globalStyles.primaryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={orders}
        keyExtractor={(o) => String(o.id)}
        refreshing={refreshing}
        onRefresh={() => reload(true)}
        contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 }}>
            <Text style={{ fontSize: 56 }}>📦</Text>
            <Text style={globalStyles.emptyText}>No orders yet</Text>
          </View>
        }
        renderItem={({ item }) => {
          const status = STATUS[item.status] || STATUS.pending;
          const count = item.items?.reduce((s, i) => s + i.quantity, 0) || 0;

          return (
            <View style={[globalStyles.card, { padding: 16, marginBottom: 12 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: COLORS.textMain, fontWeight: 'bold' }}>
                  #{String(item.id).slice(-6)}
                </Text>
                <Badge text={status.label} bg={status.bg} color={status.color} />
              </View>

              <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 4 }}>
                {new Date(item.createdAt).toLocaleDateString('fr-FR')}
              </Text>

              <Text style={{ color: COLORS.textMuted, marginTop: 8, fontSize: 13 }} numberOfLines={2}>
                {item.items?.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
              </Text>
              <Text style={{ color: COLORS.textMuted, marginTop: 4, fontSize: 12 }}>
                📍 {item.address} • {count} item{count > 1 ? 's' : ''}
              </Text>

              {item.status === 'rejected' && item.sellerMessage ? (
                <View style={[globalStyles.errorBox, { marginTop: 10, marginBottom: 0 }]}>
                  <Text style={{ color: COLORS.errorText, fontSize: 12 }}>
                    Seller message: {item.sellerMessage}
                  </Text>
                </View>
              ) : null}

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <Text style={{ color: COLORS.textAccent, fontWeight: 'bold', fontSize: 16 }}>
                  {formatPrice(item.total)}
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 11 }}>
                  {PAYMENT_LABEL[item.paymentMethod] || item.paymentMethod} •{' '}
                  {PAYMENT_STATUS[item.paymentStatus] || item.paymentStatus}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </Screen>
  );
}