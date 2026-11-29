import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme } from '@/lib/theme';
import { formatCompact } from '@/lib/format';

export interface ChartPoint {
  label: string;
  value: number;
}

function ChartBar({
  value,
  max,
  areaHeight,
  color,
  label,
  showValue,
  index,
}: {
  value: number;
  max: number;
  areaHeight: number;
  color: string;
  label: string;
  showValue: boolean;
  index: number;
}) {
  const { colors } = useTheme();
  const progress = useRef(new Animated.Value(0)).current;
  const ratio = max > 0 ? value / max : 0;
  const targetHeight = Math.max(value > 0 ? 6 : 2, ratio * areaHeight);

  useEffect(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 650,
      delay: index * 45,
      useNativeDriver: false,
    }).start();
  }, [value, index, progress]);

  const height = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [2, targetHeight],
  });

  return (
    <View style={styles.barColumn}>
      {showValue && value > 0 ? (
        <Text
          style={[styles.barValue, { color: colors.muted }]}
          numberOfLines={1}
        >
          {formatCompact(value)}
        </Text>
      ) : null}
      <Animated.View
        style={{
          width: '62%',
          maxWidth: 30,
          minWidth: 8,
          height,
          borderRadius: 7,
          backgroundColor: value > 0 ? color : colors.border,
        }}
      />
      <Text
        style={[styles.barLabel, { color: colors.muted }]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

export function BarChart({
  data,
  height = 150,
  highlightLast = true,
  showValues,
}: {
  data: ChartPoint[];
  height?: number;
  highlightLast?: boolean;
  showValues?: boolean;
}) {
  const { colors } = useTheme();
  const max = Math.max(...data.map((d) => d.value), 1);
  const niceMax = max <= 0 ? 1 : max;
  const displayValues = showValues ?? data.length <= 8;

  return (
    <View style={styles.chartRow}>
      <View style={[styles.axis, { height }]}>
        <Text style={[styles.axisLabel, { color: colors.muted }]}>
          {formatCompact(niceMax)}
        </Text>
        <Text style={[styles.axisLabel, { color: colors.muted }]}>
          {formatCompact(niceMax / 2)}
        </Text>
        <Text style={[styles.axisLabel, { color: colors.muted }]}>0</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ height }}>
          {[0, 0.5, 1].map((fraction) => (
            <View
              key={fraction}
              style={{
                position: 'absolute',
                top: height * fraction,
                left: 0,
                right: 0,
                height: 1,
                backgroundColor: colors.border,
                opacity: fraction === 1 ? 0.9 : 0.55,
              }}
            />
          ))}
          <View style={styles.barsRow}>
            {data.map((point, index) => {
              const isLast = index === data.length - 1;
              const color =
                highlightLast && isLast ? colors.green : colors.primary;
              return (
                <ChartBar
                  key={`${point.label}-${index}`}
                  value={point.value}
                  max={niceMax}
                  areaHeight={height - 22}
                  color={color}
                  label={point.label}
                  showValue={displayValues}
                  index={index}
                />
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

const DONUT_COLORS = ['#1D6FF2', '#0EA06A', '#F59E0B', '#7C5CF0', '#DC3D4B', '#0EA5C6', '#94A3B8'];

export function DonutChart({
  data,
  size = 132,
  strokeWidth = 18,
  centerLabel,
  centerValue,
}: {
  data: { label: string; value: number }[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const { colors } = useTheme();
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.surfaceAlt}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {total > 0
            ? data.map((item, index) => {
                const fraction = item.value / total;
                const dash = fraction * circumference;
                const circle = (
                  <Circle
                    key={item.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={DONUT_COLORS[index % DONUT_COLORS.length]}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${Math.max(dash - 2, 0)} ${circumference}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="round"
                    fill="none"
                  />
                );
                offset += dash;
                return circle;
              })
            : null}
        </G>
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={[styles.donutValue, { color: colors.text }]} numberOfLines={1}>
          {centerValue ?? formatCompact(total)}
        </Text>
        {centerLabel ? (
          <Text style={[styles.donutLabel, { color: colors.muted }]} numberOfLines={1}>
            {centerLabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function donutColor(index: number): string {
  return DONUT_COLORS[index % DONUT_COLORS.length];
}

const styles = StyleSheet.create({
  chartRow: {
    flexDirection: 'row',
    gap: 8,
  },
  axis: {
    width: 38,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 4,
    paddingBottom: 22,
  },
  axisLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: '100%',
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  barValue: {
    fontSize: 8.5,
    fontWeight: '700',
    marginBottom: 3,
  },
  barLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    marginTop: 6,
    height: 14,
  },
  donutCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  donutValue: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  donutLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
});
