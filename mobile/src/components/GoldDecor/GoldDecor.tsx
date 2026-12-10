import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle, Defs, G, Path, RadialGradient, Rect, Stop} from 'react-native-svg';

const GOLD = '#D9A441';
const GOLD_SOFT = '#E9C274';

/** A pointed petal standing on the circle of radius `from`, reaching `to`. */
const petal = (c: number, from: number, to: number, halfWidth: number): string => {
  const base = c - from;
  const tip = c - to;
  const belly = base - (base - tip) * 0.55;
  return (
    `M${c - halfWidth} ${base} ` +
    `C${c - halfWidth * 1.1} ${belly} ${c - halfWidth * 0.2} ${belly} ${c} ${tip} ` +
    `C${c + halfWidth * 0.2} ${belly} ${c + halfWidth * 1.1} ${belly} ${c + halfWidth} ${base} Z`
  );
};

/**
 * The gold lotus mandala behind the counter: two rings of pointed petals around
 * a cream disc. `size` is the whole decoration; `ring` is the diameter of the
 * counter ring that sits in its middle.
 */
export const Mandala: React.FC<{size: number; ring: number}> = ({size, ring}) => {
  const c = size / 2;
  const r = ring / 2;
  const reach = c - r;
  const turns = Array.from({length: 12}, (_, i) => i * 30);
  return (
    <View pointerEvents="none" style={[styles.center, {width: size, height: size}]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0.5" stopColor="#FFDF8F" stopOpacity="0.75" />
            <Stop offset="1" stopColor="#FFE9B5" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={c} cy={c} r={c} fill="url(#glow)" />
        {turns.map(angle => (
          <G key={`outer-${angle}`} rotation={angle} origin={`${c}, ${c}`}>
            <Path
              d={petal(c, r + 4, c - 2, r * 0.27)}
              fill="#FCEBC0"
              stroke={GOLD}
              strokeWidth={1.2}
            />
            <Path
              d={petal(c, r + 6, c - reach * 0.34, r * 0.16)}
              fill="none"
              stroke={GOLD_SOFT}
              strokeWidth={1}
            />
          </G>
        ))}
        {turns.map(angle => (
          <G key={`inner-${angle}`} rotation={angle + 15} origin={`${c}, ${c}`}>
            <Path
              d={petal(c, r + 2, r + reach * 0.68, r * 0.2)}
              fill="#FFF2D2"
              stroke={GOLD}
              strokeWidth={1}
            />
            <Circle cx={c} cy={c - r - reach * 0.8} r={2} fill={GOLD} />
          </G>
        ))}
        <Circle cx={c} cy={c} r={r + 9} fill="#FFF6DF" stroke={GOLD} strokeWidth={1.5} />
        <Circle
          cx={c}
          cy={c}
          r={r + 5}
          fill="none"
          stroke={GOLD}
          strokeWidth={2}
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
        <Circle cx={c} cy={c} r={r} fill="#FFFAEE" />
      </Svg>
    </View>
  );
};

/** The small gold lotus used above titles and beside page names. */
export const Lotus: React.FC<{width: number; color?: string}> = ({width, color = GOLD}) => (
  <Svg width={width} height={width * 0.68} viewBox="0 0 100 68">
    <G stroke={color} strokeWidth={3.5} fill={color} fillOpacity={0.18} strokeLinejoin="round">
      {/* centre petal */}
      <Path d="M50 4 C64 18 66 38 50 56 C34 38 36 18 50 4 Z" />
      {/* inner pair */}
      <Path d="M24 16 C40 22 49 38 50 56 C33 54 23 40 24 16 Z" />
      <Path d="M76 16 C60 22 51 38 50 56 C67 54 77 40 76 16 Z" />
      {/* outer pair */}
      <Path d="M4 34 C22 32 40 42 50 56 C30 64 12 55 4 34 Z" />
      <Path d="M96 34 C78 32 60 42 50 56 C70 64 88 55 96 34 Z" />
    </G>
    <Path d="M24 64 Q50 56 76 64" stroke={color} strokeWidth={3.5} fill="none" />
  </Svg>
);

/** One temple tower: tiers that narrow upwards, a dome and a finial. */
const tower = (key: string, x: number, w: number, h: number, base: number) => {
  const mid = x + w / 2;
  const tiers = [
    {width: w, height: h * 0.3},
    {width: w * 0.78, height: h * 0.2},
    {width: w * 0.58, height: h * 0.16},
  ];
  let y = base;
  const blocks = tiers.map((tier, i) => {
    y -= tier.height;
    return (
      <Rect
        key={i}
        x={mid - tier.width / 2}
        y={y + 1.5}
        width={tier.width}
        height={tier.height - 1.5}
        rx={1.5}
      />
    );
  });
  const dome = w * 0.24;
  return (
    <G key={key}>
      {blocks}
      <Path
        d={`M${mid - dome} ${y} C${mid - dome * 1.2} ${y - h * 0.14} ${mid - 3} ${y - h * 0.15} ${mid} ${y - h * 0.22} C${mid + 3} ${y - h * 0.15} ${mid + dome * 1.2} ${y - h * 0.14} ${mid + dome} ${y} Z`}
      />
      <Rect x={mid - 0.8} y={y - h * 0.32} width={1.6} height={h * 0.12} />
    </G>
  );
};

/** A faint row of temple towers along the bottom of a screen. */
export const TempleSkyline: React.FC<{width: number; height?: number; lift?: number}> = ({
  width,
  height = 100,
  lift = 0,
}) => {
  const u = width / 20;
  // x and width in twentieths of the screen, height as a share of the box.
  const towers: [number, number, number][] = [
    [-0.4, 2.2, 0.55],
    [1.3, 2.8, 0.88],
    [3.8, 1.9, 0.5],
    [5.4, 2.1, 0.64],
    [7.4, 1.6, 0.38],
    [9.0, 2.0, 0.3],
    [11.0, 1.6, 0.38],
    [12.6, 2.1, 0.58],
    [14.4, 1.9, 0.48],
    [16.0, 2.9, 0.94],
    [18.5, 2.0, 0.6],
  ];
  return (
    <View pointerEvents="none" style={[styles.skyline, {width, height: height + lift}]}>
      <Svg width={width} height={height + lift}>
        <G opacity={0.35} fill={GOLD_SOFT}>
          {towers.map(([x, w, h], i) => tower(`t${i}`, x * u, w * u, h * height, height - 8))}
          <Rect x={0} y={height - 9} width={width} height={9 + lift} />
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
