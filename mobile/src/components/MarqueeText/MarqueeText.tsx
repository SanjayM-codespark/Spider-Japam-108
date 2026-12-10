import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import CustomText from '../CustomText/CustomText';

/** The space between the end of the text and its next appearance. */
const GAP = 48;
/** How fast the text moves, in points a second. */
const SPEED = 36;
/** How long the start of the text rests before it moves again. */
const PAUSE_MS = 1500;

type Props = Omit<React.ComponentProps<typeof CustomText>, 'children'> & {
  children: string;
  containerStyle?: StyleProp<ViewStyle>;
  /** Centres text that fits, as on a tile. */
  centered?: boolean;
};

/**
 * One line of text that runs sideways, round and round, when it is too long for
 * its space. Text that fits stays still.
 */
const MarqueeText: React.FC<Props> = ({
  children,
  containerStyle,
  centered,
  ...textProps
}) => {
  const [boxWidth, setBoxWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const shift = useRef(new Animated.Value(0)).current;
  const runs = boxWidth > 0 && textWidth > boxWidth + 1;

  useEffect(() => {
    shift.setValue(
      centered && !runs ? Math.max(0, (boxWidth - textWidth) / 2) : 0,
    );
    if (!runs) {
      return;
    }
    // Ends with the second copy exactly where the first began, so starting over
    // is not seen.
    const distance = textWidth + GAP;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(PAUSE_MS),
        Animated.timing(shift, {
          toValue: -distance,
          duration: (distance / SPEED) * 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(shift, {toValue: 0, duration: 0, useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [runs, centered, boxWidth, textWidth, shift]);

  return (
    // Touches go to whatever holds the title, such as a card.
    <View
      pointerEvents="none"
      style={[styles.box, containerStyle]}
      onLayout={event => setBoxWidth(event.nativeEvent.layout.width)}>
      <Animated.View style={[styles.row, {transform: [{translateX: shift}]}]}>
        <View onLayout={event => setTextWidth(event.nativeEvent.layout.width)}>
          <CustomText {...textProps} numberOfLines={1}>
            {children}
          </CustomText>
        </View>
        {runs ? (
          <View style={styles.next} importantForAccessibility="no-hide-descendants">
            <CustomText {...textProps} numberOfLines={1}>
              {children}
            </CustomText>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  // Far wider than the box, so the text is laid out at its full length.
  row: {
    flexDirection: 'row',
    width: 10000,
  },
  next: {
    marginLeft: GAP,
  },
});

export default MarqueeText;
