import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StyleSheet, View} from 'react-native';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import CustomText from '../CustomText/CustomText';
import {Colors} from '../../theme/colors';
import {Fonts} from '../../theme/fonts';
import {t} from '../../i18n';

/** How long the whole celebration lasts. */
export const BURST_MS = 2400;

const SPARKS = 18;
const SPARK_COLORS = ['#D9A441', '#F2C14E', Colors.primary];

type Props = {
  /** Diameter of the counter ring the burst grows out of. */
  ring: number;
  /** The mala just finished. */
  malas: number;
  onDone: () => void;
};

/**
 * Shown over the counter when a mala is completed: gold rings ripple outwards,
 * sparks fly off the circle and a banner names the mala. It takes no touches,
 * so the next bead can be counted straight through it.
 */
const MalaBurst: React.FC<Props> = ({ring, malas, onDone}) => {
  const progress = useRef(new Animated.Value(0)).current;
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: BURST_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    animation.start(({finished}) => {
      if (finished) {
        done.current();
      }
    });
    return () => animation.stop();
  }, [progress]);

  const ripple = (from: number, to: number) => ({
    opacity: progress.interpolate({
      inputRange: [0, from, from + 0.05, to, 1],
      outputRange: [0, 0, 0.9, 0, 0],
    }),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, from, to, 1],
          outputRange: [1, 1, 1.9, 1.9],
        }),
      },
    ],
  });

  const circle = {width: ring, height: ring, borderRadius: ring / 2};

  return (
    <View pointerEvents="none" style={[styles.layer, {width: ring, height: ring}]}>
      <Animated.View style={[styles.ripple, circle, ripple(0.01, 0.45)]} />
      <Animated.View style={[styles.ripple, circle, ripple(0.18, 0.62)]} />
      <Animated.View style={[styles.ripple, circle, ripple(0.35, 0.8)]} />

      {Array.from({length: SPARKS}, (_, i) => {
        const angle = (i / SPARKS) * Math.PI * 2;
        const reach = ring * (i % 2 ? 1.15 : 0.95);
        const size = i % 3 === 0 ? 11 : 7;
        const travel = (axis: number) =>
          progress.interpolate({
            inputRange: [0, 0.55, 1],
            outputRange: [axis * ring * 0.45, axis * reach, axis * reach],
          });
        return (
          <Animated.View
            key={i}
            style={[
              styles.spark,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: SPARK_COLORS[i % SPARK_COLORS.length],
                opacity: progress.interpolate({
                  inputRange: [0, 0.05, 0.4, 0.65, 1],
                  outputRange: [0, 1, 1, 0, 0],
                }),
                transform: [
                  {translateX: travel(Math.cos(angle))},
                  {translateY: travel(Math.sin(angle))},
                ],
              },
            ]}
          />
        );
      })}

      <Animated.View
        style={[
          styles.banner,
          {
            opacity: progress.interpolate({
              inputRange: [0, 0.08, 0.85, 1],
              outputRange: [0, 1, 1, 0],
            }),
            transform: [
              {translateY: -(ring / 2 + 18)},
              {
                scale: progress.interpolate({
                  inputRange: [0, 0.1, 0.18, 1],
                  outputRange: [0.5, 1.12, 1, 1],
                }),
              },
            ],
          },
        ]}>
        <MaterialDesignIcons name="check-circle" size={20} color="#FFD98A" />
        <CustomText color="#FFFFFF" numberOfLines={1} style={styles.bannerText}>
          {t('Mala {0} complete', [malas])}
        </CustomText>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: '#E4AE3F',
  },
  spark: {
    position: 'absolute',
  },
  banner: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    // Wider than the ring it sits in, so the words are never wrapped.
    minWidth: 210,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#E4AE3F',
    backgroundColor: Colors.primary,
    elevation: 6,
  },
  bannerText: {
    fontSize: 15,
    fontFamily: Fonts.bold,
  },
});

export default MalaBurst;
