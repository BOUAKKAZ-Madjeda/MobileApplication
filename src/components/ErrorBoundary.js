import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { globalStyles, COLORS } from '../styles';

// يمنع التطبيق من التسكير الكامل إذا صرا خطأ في شاشة
export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('UI crash:', error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 24 }}>
        <Text style={[globalStyles.sectionTitle, { textAlign: 'center' }]}>Oops, something broke 😕</Text>
        <Text style={{ color: COLORS.textMuted, textAlign: 'center', marginBottom: 20 }}>
          An unexpected error occurred. Please try again.
        </Text>
        <TouchableOpacity
          style={globalStyles.primaryButton}
          onPress={() => this.setState({ hasError: false })}
        >
          <Text style={globalStyles.primaryButtonText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }
}
