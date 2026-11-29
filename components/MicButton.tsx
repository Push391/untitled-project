import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mic, MicOff } from 'lucide-react-native';
import { useTheme } from '@/lib/theme';

export function MicButton({
  size = 84,
  listening,
  onPress,
  muted,
  disabled,
  variant = 'brand',
}: {
  size?: number;
  listening?: boolean;
  onPress?: () => void;
  muted?: boolean;
  disabled?: boolean;
  variant?: 'brand' | 'light';
}) {
  const { colors } = useTheme();
  const light = variant === 'light';
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop1 = Animated.loop(
      Animated.timing(ring1, {
        toValue: 1,
        duration: 2100,
        useNativeDriver: true,
      })
    );
    const loop2 = Animated.loop(
      Animated.timing(ring2, {
        toValue: 1,
        duration: 2100,
        delay: 700,
        useNativeDriver: true,
      })
    );
    loop1.start();
    loop2.start();
    return () => {
      loop1.stop();
      loop2.stop();
    };
  }, [ring1, ring2]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breathe]);

  const ringStyle = (value: Animated.Value, extraDelay = 0) => ({
    transform: [
      {
        scale: value.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.55],
        }),
      },
    ],
    opacity: value.interpolate({
      inputRange: [0, 0.15, 1],
      outputRange: [0, listening ? 0.45 : 0.22, 0],
    }),
  });

  const scale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [1, listening ? 1.06 : 1.02],
  });

  const outer = size * 1.85;

  return (
    <View style={{ width: outer, height: outer, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            width: size * 1.14,
            height: size * 1.14,
            borderRadius: (size * 1.14) / 2,
            borderColor: light
              ? 'rgba(255,255,255,0.85)'
              : listening
                ? colors.green
                : colors.primary,
          },
          ringStyle(ring1),
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            width: size * 1.14,
            height: size * 1.14,
            borderRadius: (size * 1.14) / 2,
            borderColor: light
              ? 'rgba(255,255,255,0.85)'
              : listening
                ? colors.green
                : colors.primary,
          },
          ringStyle(ring2),
        ]}
      />
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          onPress={disabled ? undefined : onPress}
          style={({ pressed }) => [
            styles.button,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              opacity: disabled ? 0.55 : pressed ? 0.9 : 1,
              shadowColor: listening ? colors.green : colors.primary,
            },
          ]}
        >
          <LinearGradient
            colors={
              light
                ? ['#FFFFFF', '#EAF2FF']
                : muted
                  ? ['#94A3B8', '#64748B']
                  : listening
                    ? ['#16C487', '#0A7D53']
                    : ['#2C7DF7', '#1558C9']
            }
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={[
              styles.gradient,
              { borderRadius: size / 2, width: size, height: size },
            ]}
          >
            {muted ? (
              <MicOff
                size={size * 0.38}
                color={light ? colors.primary : '#FFFFFF'}
                strokeWidth={2.2}
              />
            ) : (
              <Mic
                size={size * 0.4}
                color={light ? colors.primary : '#FFFFFF'}
                strokeWidth={2.2}
              />
            )}
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    borderWidth: 2,
  },
  button: {
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
