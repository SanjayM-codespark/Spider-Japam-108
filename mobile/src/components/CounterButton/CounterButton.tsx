import React, {ReactNode, useCallback, useEffect, useRef} from 'react';
import {Animated, Easing, TouchableOpacity, StyleSheet, ViewStyle} from 'react-native';
import HapticFeedback from 'react-native-haptic-feedback';
import ProgressRing from '../ProgressRing/ProgressRing';
import {Mandala} from '../GoldDecor/GoldDecor';
import MalaBurst from '../MalaBurst/MalaBurst';
import {playTapSound} from '../../services/sound';
import {Colors} from '../../theme/colors';

interface CounterButtonProps {
  onPress: () => void;
  size?: number;
  strokeWidth?: number;
  style?: ViewStyle;
  progress?: number;
  progressColor?: string;
  trackColor?: string;
  /** Draw the gold mandala behind the ring. */
  mandala?: boolean;
  /** Set when a mala has just been completed; `key` is new for each one. */
  completion?: {key: number; malas: number} | null;
  onCompletionShown?: () => void;
  children?: ReactNode;
}

const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: true,
};

/** How far the wheel turns for one bead, in turns: half a petal. */
const STEP = 1 / 24;

const CounterButton: React.FC<CounterButtonProps> = ({
  onPress,
  size = 200,
  strokeWidth = 8,
  style,
  progress = 0,
  progressColor = Colors.primary,
  trackColor = Colors.border,
  mandala = false,
  completion = null,
  onCompletionShown = () => {},
  children,
}) => {
  // The wheel's angle, counted in whole turns so it never has to wind back.
  const turns = useRef(new Animated.Value(0)).current;
  const target = useRef(0);

  const spin = useCallback(
    (by: number, duration: number) => {
      target.current += by;
      Animated.timing(turns, {
        toValue: target.current,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    },
    [turns],
  );

  // A finished mala sends the wheel all the way round.
  const completionKey = completion?.key;
  useEffect(() => {
    if (completionKey !== undefined) {
      HapticFeedback.trigger('notificationSuccess', hapticOptions);
      spin(1, 1600);
    }
  }, [completionKey, spin]);

  const handlePress = () => {
    HapticFeedback.trigger('impactMedium', hapticOptions);
    playTapSound();
    spin(STEP, 350);
    onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.button, {width: size, height: size, borderRadius: size / 2}, style]}
      onPress={handlePress}
      activeOpacity={0.85}>
      {mandala ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.wheel,
            {
              width: size * 1.6,
              height: size * 1.6,
              transform: [
                {
                  rotate: turns.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}>
          <Mandala size={size * 1.6} ring={size} />
        </Animated.View>
      ) : null}
      <ProgressRing
        size={size}
        strokeWidth={strokeWidth}
        progress={progress}
        trackColor={trackColor}
        progressColor={progressColor}>
        {children}
      </ProgressRing>
      {completion ? (
        <MalaBurst
          key={completion.key}
          ring={size}
          malas={completion.malas}
          onDone={onCompletionShown}
        />
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wheel: {
    position: 'absolute',
  },
});

export default CounterButton;