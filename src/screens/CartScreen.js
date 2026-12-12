import React, { useMemo, useState } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import API from '../api/axios';
import Screen from '../components/Screen';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { getErrorMessage } from '../utils/errors';
import { formatPrice, getId, getImage } from '../utils/format';
import { WILAYAS } from '../utils/wilayas';
import { globalStyles, COLORS } from '../styles';

const PHONE_REGEX = /^0[567]\d{8}$/; // 05XXXXXXXX / 06XXXXXXXX / 07XXXXXXXX

// الأيقونات (الأسماء لازم تطابق الملفات في assets/ بالضبط)
const ICONS = {
  emptyCart: require('../../assets/shop-icon.png'),
  shipping: require('../../assets/shipping-icon.png'),
  payment: require('../../assets/credit-card.png'),
  cashOnDelivery: require('../../assets/cashDelivery-icon.png'),
  card: require('../../assets/credit-card.png'),
};

// value لازم يطابق PAYMENT_METHODS في الباكاند
const PAYMENT_OPTIONS = [
  { value: 'cash_on_delivery', label: 'Cash on Delivery', icon: ICONS.cashOnDelivery, tint: true },
  { value: 'card', label: 'Gold Card / CIB', icon: ICONS.card, tint: true },
];

export default function CartScreen({ navigation }) {
  const { user } = useAuth();
  const { cart, cartSubtotal, updateQuantity, removeFromCart, clearCart } = useShop();

  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [wilaya, setWilaya] = useState(null);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  // نافذة وبيانات البطاقة (شكلية / محاكاة في الواجهة)
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardConfirmed, setCardConfirmed] = useState(false);

  // وصل التسليم بعد تأكيد الطلب من السيرفر
  const [receiptOrder, setReceiptOrder] = useState(null);

  // نافذة اختيار الولاية
  const [pickerOpen, setPickerOpen] = useState(false);
  const [wilayaSearch, setWilayaSearch] = useState('');

  const filteredWilayas = useMemo(() => {
    const q = wilayaSearch.trim().toLowerCase();
    return q ? WILAYAS.filter((w) => w.label.toLowerCase().includes(q)) : WILAYAS;
  }, [wilayaSearch]);

  const handleSaveCard = () => {
    const cleanNum = cardNumber.replace(/\s/g, '');
    if (cleanNum.length < 12) {
      Alert.alert('Notice', 'Please enter a valid card number');
      return;
    }
    if (!cardExpiry.trim() || cardCvv.trim().length < 3) {
      Alert.alert('Notice', 'Please enter expiry date and CVV');
      return;
    }
    setCardConfirmed(true);
    setCardModalOpen(false);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Notice', 'Your cart is currently empty!');
      return;
    }
    if (!wilaya) {
      Alert.alert('Notice', 'Please choose your wilaya');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Notice', 'Please enter your address (municipality, street...)');
      return;
    }
    if (!PHONE_REGEX.test(phone.replace(/\s/g, ''))) {
      Alert.alert('Notice', 'Please enter a valid phone number (e.g., 0550123456)');
      return;
    }
    if (paymentMethod === 'card' && !cardConfirmed) {
      setCardModalOpen(true);
      return;
    }

    const cleanPhone = phone.replace(/\s/g, '');
    const fullAddress = `${wilaya.name}, ${address.trim()}`;

    // نفس الشكل اللي ينتظرو الباكاند (الأسعار والمجموع يحسبهم السيرفر)
    const payload = {
      items: cart.map((item) => ({ productId: getId(item), quantity: item.quantity })),
      paymentMethod,
      phone: cleanPhone,
      address: fullAddress,
    };

    try {
      setLoading(true);
      const { data: order } = await API.post('/orders', payload);

      clearCart();
      setCardConfirmed(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

      setReceiptOrder(
        order || {
          _id: 'PENDING-ID',
          total: cartSubtotal,
          status: 'pending',
          paymentMethod,
          paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid',
          address: fullAddress,
          phone: cleanPhone,
        }
      );
    } catch (err) {
      console.error(err);
      Alert.alert('Order Error', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && !receiptOrder) {
    return (
      <Screen edges={['left', 'right']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Image
            source={ICONS.emptyCart}
            style={{ width: 90, height: 90, marginBottom: 6 }}
            contentFit="contain"
            tintColor={COLORS.textAccent}
          />
          <Text style={globalStyles.emptyText}>Your cart is empty</Text>
          <TouchableOpacity
            style={[globalStyles.primaryButton, { marginTop: 15, paddingHorizontal: 20 }]}
            onPress={() => navigation.navigate('Shop')}
          >
            <Text style={globalStyles.primaryButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const qtyButton = (label, onPress) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        width: 30,
        height: 30,
        borderRadius: 8,
        backgroundColor: COLORS.inputBackground,
        borderWidth: 1,
        borderColor: COLORS.inputBorder,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: COLORS.textMain, fontSize: 16, fontWeight: 'bold' }}>{label}</Text>
    </TouchableOpacity>
  );

  const sectionHeader = (icon, title) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15 }}>
      <Image
        source={icon}
        style={{ width: 24, height: 24 }}
        contentFit="contain"
        tintColor={COLORS.textAccent}
      />
      <Text style={[globalStyles.sectionTitle, { marginBottom: 0 }]}>{title}</Text>
    </View>
  );

  const last4 = cardNumber.replace(/\s/g, '').slice(-4);

  return (
    <Screen edges={['left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 30 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={globalStyles.sectionTitle}>Selected Items ({cart.length})</Text>

          {cart.map((item) => {
            const id = getId(item);
            return (
              <View key={id} style={globalStyles.productCard}>
                <Image source={{ uri: getImage(item) }} style={globalStyles.productImage} contentFit="cover" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={globalStyles.productName} numberOfLines={1}>{item.name}</Text>
                  <Text style={globalStyles.productPrice}>{formatPrice(Number(item.price) * item.quantity)}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
                    {qtyButton('−', () => updateQuantity(id, -1))}
                    <Text style={{ color: COLORS.textMain, fontWeight: 'bold', minWidth: 20, textAlign: 'center' }}>
                      {item.quantity}
                    </Text>
                    {qtyButton('+', () => updateQuantity(id, 1))}
                  </View>
                </View>
                <TouchableOpacity
                  style={{ backgroundColor: COLORS.errorBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
                  onPress={() => removeFromCart(id)}
                >
                  <Text style={{ color: COLORS.errorText, fontSize: 12, fontWeight: 'bold' }}>Remove</Text>
                </TouchableOpacity>
              </View>
            );
          })}

          {sectionHeader(ICONS.shipping, 'Shipping')}

          <TouchableOpacity
            style={[globalStyles.input, { justifyContent: 'center' }]}
            onPress={() => setPickerOpen(true)}
          >
            <Text style={{ color: wilaya ? COLORS.textMain : COLORS.textMuted, fontSize: 13 }}>
              {wilaya ? wilaya.label : 'Choose your wilaya ▾'}
            </Text>
          </TouchableOpacity>

          <TextInput
            style={globalStyles.input}
            placeholder="Address (municipality, street...)"
            placeholderTextColor={COLORS.textMuted}
            value={address}
            onChangeText={setAddress}
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Phone (e.g., 0550123456)"
            placeholderTextColor={COLORS.textMuted}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={14}
          />

          {sectionHeader(ICONS.payment, 'Payment Method')}

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PAYMENT_OPTIONS.map((opt) => {
              const active = paymentMethod === opt.value;
              const color = active ? COLORS.textAccent : COLORS.textMuted;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    {
                      flexGrow: 1,
                      minWidth: '45%',
                      backgroundColor: COLORS.cardBackground,
                      paddingVertical: 12,
                      paddingHorizontal: 8,
                      borderRadius: 8,
                      borderWidth: 1.5,
                      borderColor: COLORS.border,
                      alignItems: 'center',
                      gap: 6,
                    },
                    active && { borderColor: COLORS.primary, backgroundColor: '#8b5cf61f' },
                  ]}
                  onPress={() => {
                    setPaymentMethod(opt.value);
                    if (opt.value === 'card' && !cardConfirmed) {
                      setCardModalOpen(true);
                    }
                  }}
                >
                  <Image
                    source={opt.icon}
                    style={{ width: 28, height: 28 }}
                    contentFit="contain"
                    tintColor={opt.tint ? color : undefined}
                  />
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color, textAlign: 'center' }}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {paymentMethod === 'cash_on_delivery' && (
            <View
              style={{
                marginTop: 10,
                padding: 12,
                borderRadius: 8,
                backgroundColor: COLORS.cardBackground,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            >
              <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>
                Pay cash upon delivery (order total + courier fee).
              </Text>
            </View>
          )}

          {paymentMethod === 'card' && (
            <TouchableOpacity
              onPress={() => setCardModalOpen(true)}
              style={{
                marginTop: 10,
                padding: 12,
                borderRadius: 8,
                backgroundColor: cardConfirmed ? '#22c55e26' : '#8b5cf61f',
                borderWidth: 1,
                borderColor: cardConfirmed ? '#22c55e' : COLORS.primary,
              }}
            >
              <Text style={{ color: cardConfirmed ? '#86efac' : COLORS.textAccent, fontSize: 12 }}>
                {cardConfirmed
                  ? `✅ Gold Card / CIB ready (•••• ${last4}). Tap to edit.`
                  : 'Tap to enter Gold Card / CIB details (simulated)'}
              </Text>
            </TouchableOpacity>
          )}

          <View style={[globalStyles.card, { marginTop: 25 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 15, fontWeight: 'bold' }}>Total</Text>
              <Text style={{ color: COLORS.textAccent, fontSize: 18, fontWeight: 'bold' }}>
                {formatPrice(cartSubtotal)}
              </Text>
            </View>
            {wilaya && (
              <Text style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 8 }}>
                + Delivery ≈ {formatPrice(wilaya.fee)} (paid to the courier)
              </Text>
            )}

            <TouchableOpacity
              style={[globalStyles.primaryButton, { marginTop: 8 }, loading && { opacity: 0.6 }]}
              onPress={handleCheckout}
              disabled={loading}
            >
              <Text style={globalStyles.primaryButtonText}>
                {loading ? 'Processing Order...' : 'Confirm Order ✅'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* نافذة معلومات البطاقة الذهبية / CIB (شكلية) */}
      <Modal
        visible={cardModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCardModalOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: COLORS.cardBackground,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 20,
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <Text style={globalStyles.sectionTitle}>Gold Card / CIB (Simulated)</Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 12 }}>
              UI simulation only — no real charge is processed in-app.
            </Text>

            <TextInput
              style={globalStyles.input}
              placeholder="Card Number (e.g., 6280 0000 0000 0000)"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              value={cardNumber}
              onChangeText={setCardNumber}
              maxLength={23}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                style={[globalStyles.input, { flex: 1 }]}
                placeholder="MM/YY"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="numbers-and-punctuation"
                value={cardExpiry}
                onChangeText={setCardExpiry}
                maxLength={5}
              />
              <TextInput
                style={[globalStyles.input, { flex: 1 }]}
                placeholder="CVV"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="number-pad"
                secureTextEntry
                value={cardCvv}
                onChangeText={setCardCvv}
                maxLength={4}
              />
            </View>

            <TouchableOpacity
              style={[globalStyles.primaryButton, { marginTop: 10 }]}
              onPress={handleSaveCard}
            >
              <Text style={globalStyles.primaryButtonText}>Use Card ✅</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setCardModalOpen(false)}
              style={{ alignItems: 'center', marginTop: 12 }}
            >
              <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* اختيار الولاية */}
      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background, padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={globalStyles.sectionTitle}>Choose your wilaya</Text>
            <TouchableOpacity onPress={() => setPickerOpen(false)}>
              <Text style={{ color: COLORS.errorText, fontWeight: 'bold' }}>Close</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={globalStyles.input}
            placeholder="Search..."
            placeholderTextColor={COLORS.textMuted}
            value={wilayaSearch}
            onChangeText={setWilayaSearch}
          />

          <FlatList
            data={filteredWilayas}
            keyExtractor={(w) => String(w.code)}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={{
                  paddingVertical: 14,
                  paddingHorizontal: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.border,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}
                onPress={() => {
                  setWilaya(item);
                  setPickerOpen(false);
                  setWilayaSearch('');
                }}
              >
                <Text style={{ color: COLORS.textMain }}>{item.label}</Text>
                <Text style={{ color: COLORS.textMuted }}>{formatPrice(item.fee)}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* وصل التسليم بعد تأكيد الطلبية */}
      <Modal
        visible={Boolean(receiptOrder)}
        transparent
        animationType="fade"
        onRequestClose={() => setReceiptOrder(null)}
      >
        <View style={{ flex: 1, backgroundColor: '#000000bb', justifyContent: 'center', padding: 20 }}>
          <View
            style={{
              backgroundColor: COLORS.cardBackground,
              borderRadius: 16,
              padding: 20,
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <Text style={globalStyles.sectionTitle}>Order Receipt 📄</Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 12, marginBottom: 12 }}>
              Thank you {user?.name || ''}! Your order has been sent to the seller.
            </Text>

            <View style={{ gap: 8, marginBottom: 16 }}>
              <Text style={{ color: COLORS.textMain, fontSize: 13 }}>
                Total: {formatPrice(receiptOrder?.total ?? cartSubtotal)}
              </Text>
              <Text style={{ color: COLORS.textMain, fontSize: 13 }}>
                Payment: {receiptOrder?.paymentMethod || paymentMethod} ({receiptOrder?.paymentStatus || 'pending'})
              </Text>
              <Text style={{ color: COLORS.textMain, fontSize: 13 }}>
                Status: {receiptOrder?.status || 'pending'}
              </Text>
              <Text style={{ color: COLORS.textMain, fontSize: 13 }}>
                Address: {receiptOrder?.address || '—'}
              </Text>
              <Text style={{ color: COLORS.textMain, fontSize: 13 }}>
                Phone: {receiptOrder?.phone || '—'}
              </Text>
            </View>

            <TouchableOpacity
              style={globalStyles.primaryButton}
              onPress={() => {
                setReceiptOrder(null);
                navigation.navigate('Orders');
              }}
            >
              <Text style={globalStyles.primaryButtonText}>View My Orders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setReceiptOrder(null)}
              style={{ alignItems: 'center', marginTop: 12 }}
            >
              <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}