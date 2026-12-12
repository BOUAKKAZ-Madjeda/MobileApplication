import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { globalStyles, COLORS } from '../styles';


function SkeletonCard() {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  const block = (style) => (
    <View style={[{ backgroundColor: COLORS.inputBackground, borderRadius: 6 }, style]} />
  );

  return (
    <Animated.View style={[globalStyles.productCard, { opacity }]}>
      {block({ width: 65, height: 65, borderRadius: 8 })}
      <View style={{ flex: 1, marginLeft: 12 }}>
        {block({ height: 14, width: '60%', marginBottom: 8 })}
        {block({ height: 10, width: '90%', marginBottom: 6 })}
        {block({ height: 12, width: '30%' })}
      </View>
    </Animated.View>
  );
}

export default function SkeletonList({ count = 5 }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}
