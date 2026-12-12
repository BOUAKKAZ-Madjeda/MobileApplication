import React, { useState } from 'react';
import { TextInput, TouchableOpacity, Text, View } from 'react-native';
import { globalStyles, COLORS } from '../styles';

// حقل كلمة السر مع زر إظهار/إخفاء
export default function PasswordInput({ value, onChangeText, placeholder = 'Password' }) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={{ justifyContent: 'center' }}>
      <TextInput
        style={[globalStyles.input, { paddingRight: 48 }]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TouchableOpacity
        onPress={() => setVisible((v) => !v)}
        style={{ position: 'absolute', right: 14, top: 0, bottom: 12, justifyContent: 'center' }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={{ fontSize: 16 }}>{visible ? '🙈' : '🔒'}</Text>
      </TouchableOpacity>
    </View>
  );
}
