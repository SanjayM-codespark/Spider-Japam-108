import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop} from 'react-native-svg';

/**
 * A ring of gold petals with a soft glow, drawn behind the counter ring.
 * `size` is the whole decoration; the counter ring sits in its middle.
 */
export const Mandala: React.FC<{size: number}> = ({size}) => {
  const c = size / 2;
  const petals = 24;
  const petalLength = size * 0.14;
  const petalWidth = size * 0.05;
  const inner = size * 0.36;
  return (
    <View pointerEvents="none" style={[styles.center, {width: size, height: size}]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor="#FFF4D6" stopOpacity="0.95" />
            <Stop offset="1" stopColor="#F3D58A" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={c} cy={c} r={c} fill="url(#glow)" />
        {Array.from({length: petals}).map((_, i) => (
          <G key={i} rotation={(360 / petals) * i} origin={`${c}, ${c}`}>
            <Ellipse
              cx={c}
              cy={c - inner - petalLength / 2}
              rx={petalWidth / 2}
              ry={petalLength / 2}
              fill="#F6E3B0"
              stroke="#D4AC5A"
              strokeWidth={1}
            />
          </G>
        ))}
        <Circle cx={c} cy={c} r={inner + 2} fill="none" stroke="#D4AC5A" strokeWidth={1.5} />
      </Svg>
    </View>
  );
};

/** A faint row of temple towers along the bottom of a screen. */
export const TempleSkyline: React.FC<{width: number; height?: number}> = ({
  width,
  height = 90,
}) => {
  const tower = (x: number, w: number, h: number) => {
    const base = height;
    const top = base - h;
    return (
      <G key={x}>
        <Rect x={x} y={top + h * 0.35} width={w} height={h * 0.65} fill="#EBD7A8" />
        <Path
          d={`M${x} ${top + h * 0.35} Q${x + w / 2} ${top - h * 0.1} ${x + w} ${top + h * 0.35} Z`}
          fill="#EBD7A8"
        />
        <Rect x={x + w / 2 - 1} y={top - h * 0.18} width={2} height={h * 0.22} fill="#EBD7A8" />
      </G>
    );
  };
  const u = width / 10;
  return (
    <View pointerEvents="none" style={[styles.skyline, {width, height}]}>
      <Svg width={width} height={height}>
        <G opacity={0.55}>
          {tower(u * 0.2, u * 1.1, height * 0.55)}
          {tower(u * 1.6, u * 0.9, height * 0.75)}
          {tower(u * 3.0, u * 1.4, height * 0.95)}
          {tower(u * 4.8, u * 0.9, height * 0.6)}
          {tower(u * 6.2, u * 1.4, height * 0.95)}
          {tower(u * 8.0, u * 0.9, height * 0.75)}
          {tower(u * 9.0, u * 0.9, height * 0.55)}
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skyline: {
    position: 'absolute',
    bottom: 0,
    start: 0,
  },
});
