import React, {useRef, useState} from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
} from 'react-native';
import CustomText from '../CustomText/CustomText';
import {Colors} from '../../theme/colors';
import {Fonts} from '../../theme/fonts';

const LINE_HEIGHT = 31;

/** How much of the script is on screen before it scrolls. */
const VISIBLE_LINES = 6;

/** How many of those lines are lit. */
const ACTIVE_LINES = 4;

/** The colour of a line that is not lit yet. */
const DIM_COLOR = 'rgba(58, 16, 12, 0.34)';

/**
 * A mantra shown the way a music app shows lyrics: a few lines are bright, the
 * rest are dim, and the bright ones follow the scroll.
 *
 * The lit window starts at the top of the box and slides to its bottom as the
 * script is scrolled, so the first and the last lines both get their turn
 * without blank space having to be added after the text. A script that fits in
 * the box cannot be scrolled, so all of it stays bright.
 */
const MantraLyrics: React.FC<{text: string}> = ({text}) => {
  const lines = text.split(/\r?\n/);

  const [overflows, setOverflows] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const viewport = useRef(0);
  const content = useRef(0);
  const tops = useRef<number[]>([]);

  const measure = () => {
    if (viewport.current > 0 && content.current > 0) {
      setOverflows(content.current > viewport.current);
    }
  };

  const isActive = (index: number): boolean => {
    if (!overflows) {
      return true;
    }
    const windowHeight = ACTIVE_LINES * LINE_HEIGHT;
    const distance = content.current - viewport.current;
    const progress = Math.min(1, Math.max(0, scrollY / distance));
    const start = scrollY + progress * Math.max(0, viewport.current - windowHeight);
    // Until a line has been measured, assume it is one row high.
    const middle = (tops.current[index] ?? index * LINE_HEIGHT) + LINE_HEIGHT / 2;
    return middle >= start && middle < start + windowHeight;
  };

  return (
    <ScrollView
      style={styles.scroll}
      showsVerticalScrollIndicator={overflows}
      nestedScrollEnabled
      scrollEventThrottle={16}
      onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) =>
        setScrollY(e.nativeEvent.contentOffset.y)
      }
      onLayout={(e: LayoutChangeEvent) => {
        viewport.current = e.nativeEvent.layout.height;
        measure();
      }}
      onContentSizeChange={(_width, height) => {
        content.current = height;
        measure();
      }}>
      {lines.map((line, index) => (
        <CustomText
          key={index}
          variant="body"
          color={isActive(index) ? Colors.primaryTextColor : DIM_COLOR}
          style={[styles.line, isActive(index) && styles.activeLine]}
          onLayout={(e: LayoutChangeEvent) => {
            tops.current[index] = e.nativeEvent.layout.y;
          }}>
          {/* A space keeps the height of the blank line between two verses. */}
          {line || ' '}
        </CustomText>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  // The full width of the card, so a line growing does not shift the others.
  // Capped rather than given flex, so a short script leaves a short card.
  // Vertical space is kept off contentContainerStyle, because
  // onContentSizeChange counts it and a script that fits would then measure as
  // overflowing.
  scroll: {
    alignSelf: 'stretch',
    maxWidth: '100%',
    flexGrow: 0,
    flexShrink: 1,
    maxHeight: VISIBLE_LINES * LINE_HEIGHT,
  },
  line: {
    textAlign: 'center',
    fontFamily: Fonts.italic,
    fontSize: 13,
    lineHeight: LINE_HEIGHT,
  },
  // The lit lines are larger; the line height is shared so nothing jumps.
  activeLine: {
    fontSize: 20,
  },
});

export default MantraLyrics;
