import React, { useRef, useState } from 'react';
import { View, PanResponder, StyleSheet, LayoutChangeEvent } from 'react-native';
import { colors } from '../theme';

const THUMB = 24;

type Props = {
  min: number; max: number; low: number; high: number;
  onChange: (low: number, high: number) => void;
};

export default function RangeSlider({ min, max, low, high, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const track = Math.max(width - THUMB, 1);

  const latest = useRef({ low, high, track, min, max, onChange });
  latest.current = { low, high, track, min, max, onChange };
  const start = useRef({ low, high });

  const toValue = (base: number, dx: number) => {
    const { track: t, min: mn, max: mx } = latest.current;
    return Math.round(base + (dx / t) * (mx - mn));
  };

  const lowPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { start.current.low = latest.current.low; },
      onPanResponderMove: (_, g) => {
        const { high: h, min: mn, onChange: cb } = latest.current;
        cb(Math.max(mn, Math.min(toValue(start.current.low, g.dx), h)), h);
      },
    })
  ).current;

  const highPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { start.current.high = latest.current.high; },
      onPanResponderMove: (_, g) => {
        const { low: l, max: mx, onChange: cb } = latest.current;
        cb(l, Math.min(mx, Math.max(toValue(start.current.high, g.dx), l)));
      },
    })
  ).current;

  const pos = (v: number) => ((v - min) / (max - min)) * track;

  return (
    <View style={styles.wrap} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      <View style={styles.base} />
      <View style={[styles.active, { left: pos(low) + THUMB / 2, width: pos(high) - pos(low) }]} />
      <View style={[styles.thumb, { left: pos(low) }]} {...lowPan.panHandlers} />
      <View style={[styles.thumb, { left: pos(high) }]} {...highPan.panHandlers} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 32, justifyContent: 'center' },
  base: {
    position: 'absolute', left: THUMB / 2, right: THUMB / 2, height: 4, borderRadius: 2,
    backgroundColor: '#E3E6F0',
  },
  active: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: colors.primary },
  thumb: {
    position: 'absolute', top: 4, width: THUMB, height: THUMB, borderRadius: THUMB / 2,
    backgroundColor: '#fff', borderWidth: 2, borderColor: colors.primary,
  },
});