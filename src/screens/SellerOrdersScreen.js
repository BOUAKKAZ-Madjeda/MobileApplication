import React, { useCallback, useState } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import API from '../api/axios';
import Screen from '../components/Screen';
import { getErrorMessage } from '../utils/errors';
import { formatPrice, getId } from '../utils/format';
import { globalStyles, COLORS } from '../styles';

export default function SellerOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [messages, setMessages] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const { data } = await API.get('/orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchOrders(false);
    }, [fetchOrders])
  );

  const handleDecision = async (order, status) => {
    const orderId = getId(order);
    const sellerMessage = String(messages[orderId] || '').trim();

    if (status === 'rejected' && !sellerMessage) {
      Alert.alert('Notice', 'Please enter a message explaining why the order is rejected.');
      return;
    }

    try {
      setSubmittingId(orderId);
      const { data: updated } = await API.patch(`/orders/${orderId}`, {
        status,
        sellerMessage: sellerMessage || undefined,
      });

      setOrders((prev) =>
        prev.map((item) => (getId(item) === orderId ? { ...item, ...updated } : item))
      );
      Alert.alert('Done', `Order marked as ${status}.`);
    } catch (err) {
      console.error(err);
      Alert.alert('Update Error', getErrorMessage(err));
    } finally {
      setSubmittingId(null);
    }
  };

  const statusBadge = (status) => {
    if (status === 'confirmed') {
      return { bg: '#22c55e26', color: '#86efac', label: 'Confirmed' };
    }
    if (status === 'rejected') {
      return { bg: COLORS.errorBg, color: COLORS.errorText, label: 'Rejected' };
    }
    return { bg: '#f59e0b26', color: '#fcd34d', label: 'Waiting for the seller' };
  };

  const renderOrder = ({ item }) => {
    const orderId = getId(item);
    const badge = statusBadge(item.status);
    const isPending = item.status === 'pending';
    const busy = submittingId === orderId;

    return (
      <View style={[globalStyles.card, { marginBottom: 14 }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ color: COLORS.textMain, fontWeight: 'bold', fontSize: 15 }}>
            #{String(orderId).slice(-6).toUpperCase()}
          </Text>
          <View style={{ backgroundColor: badge.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
            <Text style={{ color: badge.color, fontSize: 12, fontWeight: 'bold' }}>{badge.label}</Text>
          </View>
        </View>

        {item.createdAt && (
          <Text style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 8 }}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        )}

        <Text style={{ color: COLORS.textMain, fontSize: 13, fontWeight: 'bold' }}>
          {item.user?.name || 'Customer'} {item.user?.email ? `· ${item.user.email}` : ''}
        </Text>
        <Text style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 10 }}>
          {item.phone || '—'} {item.address ? `· ${item.address}` : ''}
        </Text>

        {(item.items || []).map((line, idx) => (
          <View
            key={line._id || idx}
            style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}
          >
            <Text style={{ color: COLORS.textMain, fontSize: 13 }}>
              {line.name} × {line.quantity}
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
              {formatPrice(Number(line.price || 0) * Number(line.quantity || 1))}
            </Text>
          </View>
        ))}

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
            paddingTop: 8,
            marginTop: 8,
          }}
        >
          <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>
            {item.paymentMethod === 'cash_on_delivery' ? 'Cash on delivery' : item.paymentMethod}
          </Text>
          <Text style={{ color: COLORS.textAccent, fontWeight: 'bold', fontSize: 15 }}>
            {formatPrice(item.total)}
          </Text>
        </View>

        {isPending ? (
          <View style={{ marginTop: 12 }}>
            <TextInput
              style={globalStyles.input}
              placeholder="Message to the customer (required if you reject)"
              placeholderTextColor={COLORS.textMuted}
              value={messages[orderId] || ''}
              onChangeText={(txt) => setMessages((prev) => ({ ...prev, [orderId]: txt }))}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <TouchableOpacity
                style={[globalStyles.primaryButton, { flex: 1, opacity: busy ? 0.6 : 1 }]}
                disabled={busy}
                onPress={() => handleDecision(item, 'confirmed')}
              >
                <Text style={globalStyles.primaryButtonText}>
                  {busy ? '...' : 'Confirm order'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: COLORS.errorBg,
                  borderRadius: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingVertical: 12,
                  opacity: busy ? 0.6 : 1,
                }}
                disabled={busy}
                onPress={() => handleDecision(item, 'rejected')}
              >
                <Text style={{ color: COLORS.errorText, fontWeight: 'bold' }}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : item.sellerMessage ? (
          <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 8 }}>
            Message: {item.sellerMessage}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12 }}>
        <Text style={[globalStyles.sectionTitle, { marginBottom: 0 }]}>Customer orders</Text>
        <TouchableOpacity
          onPress={() => fetchOrders(true)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            backgroundColor: COLORS.cardBackground,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >
          <Text style={{ color: COLORS.textMain, fontSize: 12 }}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => String(getId(o))}
          renderItem={renderOrder}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchOrders(true)}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <Text style={[globalStyles.emptyText, { marginTop: 40 }]}>No orders yet.</Text>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}