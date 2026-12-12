import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

// ساعة رملية تدور بلا توقف
export default function SpinningHourglass({ size = 18 }) {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1600,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.Text style={{ fontSize: size, transform: [{ rotate }] }}>⏳</Animated.Text>
  );
}