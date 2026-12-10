import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import Svg, {Circle, Line, Polyline} from 'react-native-svg';
import CustomText from '../CustomText/CustomText';
import {Fonts} from '../../theme/fonts';
import {ThemeColors} from '../../theme/colors';

export type TrendPoint = {
  /** The label under the point; two lines at most. */
  top: string;
  bottom: string;
  value: number;
};

type Props = {
  points: TrendPoint[];
  selected: number | null;
  onSelect: (index: number) => void;
  /** Text for a value on the left axis. */
  formatTick: (value: number) => string;
  colors: ThemeColors;
};

const PLOT_HEIGHT = 220;
const AXIS_WIDTH = 40;
const TICKS = 3;
/** Room for the top tick label and for a dot that sits on the top line. */
const PAD = 10;

/** The top of the axis: a round number that splits into three equal steps. */
export const axisMax = (largest: number): number => {
  const step = Math.max(1, largest / TICKS);
  const unit = Math.pow(10, Math.floor(Math.log10(step)));
  const nice = [1, 2, 5, 10].find(n => n * unit >= step)!;
  return nice * unit * TICKS;
};

/**
 * A line with a dot per day or month over faint grid lines. Tapping a column
 * selects its point.
 */
const TrendChart: React.FC<Props> = ({points, selected, onSelect, formatTick, colors}) => {
  const [width, setWidth] = useState(0);
  const max = axisMax(Math.max(0, ...points.map(p => p.value)));
  const plotWidth = Math.max(0, width - AXIS_WIDTH);
  const column = points.length ? plotWidth / points.length : 0;
  const x = (index: number) => AXIS_WIDTH + column * (index + 0.5);
  const y = (value: number) => PAD + PLOT_HEIGHT * (1 - value / max);
  // Thirty labels do not fit side by side, so only every fifth is written.
  const every = points.length > 14 ? 5 : 1;
  // A dozen two-word labels fit only if every other one drops a row.
  const stagger = points.length > 7 && points.length <= 14;

  return (
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      <View style={{height: PLOT_HEIGHT + PAD * 2}}>
        {Array.from({length: TICKS + 1}, (_, i) => (max / TICKS) * i).map(tick => (
          <CustomText
            key={tick}
            color={colors.primaryTextColor}
            numberOfLines={1}
            style={[styles.tick, {top: y(tick) - 8}]}>
            {formatTick(tick)}
          </CustomText>
        ))}
        {width > 0 ? (
          <Svg width={width} height={PLOT_HEIGHT + PAD * 2}>
            {Array.from({length: TICKS + 1}, (_, i) => (max / TICKS) * i).map(tick => (
              <Line
                key={tick}
                x1={AXIS_WIDTH}
                x2={width}
                y1={y(tick)}
                y2={y(tick)}
                stroke={colors.border}
                strokeWidth={1}
              />
            ))}
            <Polyline
              points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
              fill="none"
              stroke={colors.primary}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {points.map((p, i) => (
              <Circle
                key={i}
                cx={x(i)}
                cy={y(p.value)}
                r={i === selected ? 6 : points.length > 14 ? 2.5 : 4}
                fill={colors.primary}
              />
            ))}
          </Svg>
        ) : null}
        <View style={styles.touchRow}>
          {points.map((p, i) => (
            <Pressable
              key={i}
              style={styles.touch}
              onPress={() => onSelect(i)}
              accessibilityRole="button"
              accessibilityLabel={`Show ${p.top} ${p.bottom}`.trim()}
            />
          ))}
        </View>
      </View>

      <View style={[styles.labels, stagger && styles.labelsStaggered]}>
        {points.map((p, i) =>
          i % every === 0 ? (
            <View
              key={i}
              style={[styles.label, {left: x(i) - 22, top: stagger && i % 2 ? 18 : 0}]}>
              <CustomText color={colors.primaryTextColor} style={styles.labelText}>
                {p.top}
              </CustomText>
              {p.bottom ? (
                <CustomText color={colors.secondaryTextColor} style={styles.labelText}>
                  {p.bottom}
                </CustomText>
              ) : null}
            </View>
          ) : null,
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tick: {
    position: 'absolute',
    left: 0,
    width: AXIS_WIDTH - 4,
    fontSize: 11,
    lineHeight: 16,
  },
  touchRow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: AXIS_WIDTH,
    right: 0,
    flexDirection: 'row',
  },
  touch: {
    flex: 1,
  },
  labels: {
    height: 38,
  },
  labelsStaggered: {
    height: 52,
  },
  label: {
    position: 'absolute',
    width: 44,
    alignItems: 'center',
  },
  labelText: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: Fonts.regular,
  },
});

export default TrendChart;
