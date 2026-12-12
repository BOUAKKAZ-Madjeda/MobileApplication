import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { globalStyles } from '../styles';

// غلاف موحد للشاشات (safe area + الخلفية الداكنة)
export default function Screen({ children, edges = ['left', 'right', 'bottom'], style }) {
  return (
    <SafeAreaView edges={edges} style={[globalStyles.container, style]}>
      {children}
    </SafeAreaView>
  );
}
