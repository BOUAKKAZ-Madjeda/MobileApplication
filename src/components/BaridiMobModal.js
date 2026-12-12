import React from 'react';
import { Modal, Pressable, ScrollView, Text, TouchableOpacity, View, Linking, Alert } from 'react-native';
import { Image } from 'expo-image';
import { COLORS, globalStyles } from '../styles';
import { formatPrice } from '../utils/format';

// ⚠️ بدلي هاذ القيم بمعلومات حساب البريد الحقيقي تاع المتجر
export const BARIDIMOB_ACCOUNT = {
  holder: 'CarTify Store',
  rip: '00799999XXXXXXXXXX00',
};

const STEPS = [
  'Open the BaridiMob app and sign in.',
  'Choose the money transfer option and enter the RIP below.',
  'Enter the exact amount shown below and confirm with your secret code.',
  'Keep the receipt, then come back here and tap "I\'ve sent the payment".',
];

export default function BaridiMobModal({ visible, amount, onClose, onPaid }) {
  const openStore = async () => {
    try {
      await Linking.openURL('https://play.google.com/store/search?q=BaridiMob&c=apps');
    } catch (e) {
      Alert.alert('Error', 'Could not open the store');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' }}>
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: COLORS.cardBackground,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            borderWidth: 1,
            borderColor: COLORS.border,
            maxHeight: '88%',
          }}
        >
          <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <Image
                source={require('../../assets/BaridiMob-icon.png')}
                style={{ width: 34, height: 34 }}
                contentFit="contain"
              />
              <Text style={[globalStyles.sectionTitle, { marginBottom: 0 }]}>Pay with BaridiMob</Text>
            </View>

            {/* المبلغ */}
            <View style={{ backgroundColor: '#8b5cf61f', borderRadius: 12, padding: 14, marginBottom: 12 }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>Amount to send</Text>
              <Text style={{ color: COLORS.textAccent, fontSize: 24, fontWeight: 'bold' }}>
                {formatPrice(amount)}
              </Text>
            </View>

            {/* RIP: selectable باش يتنسخ بالضغط المطول */}
            <View style={{ backgroundColor: COLORS.inputBackground, borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>Account holder</Text>
              <Text style={{ color: COLORS.textMain, fontWeight: 'bold', marginBottom: 10 }}>
                {BARIDIMOB_ACCOUNT.holder}
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>RIP (long press to copy)</Text>
              <Text selectable style={{ color: COLORS.textMain, fontSize: 18, fontWeight: 'bold', letterSpacing: 1 }}>
                {BARIDIMOB_ACCOUNT.rip}
              </Text>
            </View>

            <Text style={{ color: COLORS.textAccent, fontWeight: 'bold', marginBottom: 8 }}>How to pay</Text>
            {STEPS.map((step, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
                <Text style={{ color: COLORS.textAccent, fontWeight: 'bold' }}>{i + 1}.</Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 13, flex: 1 }}>{step}</Text>
              </View>
            ))}

            <TouchableOpacity onPress={openStore} style={{ marginTop: 4, marginBottom: 16 }}>
              <Text style={{ color: COLORS.textAccent, fontSize: 12, textDecorationLine: 'underline' }}>
                Don't have BaridiMob? Get it on the Play Store
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={[globalStyles.primaryButton, { height: 50, justifyContent: 'center' }]} onPress={onPaid}>
              <Text style={[globalStyles.primaryButtonText, { fontSize: 15 }]}>I've sent the payment ✅</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', marginTop: 14 }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}