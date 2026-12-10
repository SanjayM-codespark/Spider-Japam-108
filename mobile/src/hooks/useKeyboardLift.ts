import {useEffect, useRef} from 'react';
import {Animated, Keyboard, Platform, ViewInstance} from 'react-native';

/** The space left between the field and the keyboard. */
const GAP = 12;

/**
 * Slides a form up just far enough for the focused field to clear the keyboard,
 * and back down when the keyboard closes. A field the keyboard does not cover
 * does not move anything.
 *
 * Put `lift` on an Animated.View's translateY around the form, give each field
 * that can be covered a wrapping View, and call `focus` with that View's ref.
 */
export const useKeyboardLift = () => {
  const lift = useRef(new Animated.Value(0)).current;
  const offset = useRef(0);
  const keyboardTop = useRef<number | null>(null);
  const focused = useRef<ViewInstance | null>(null);

  const slideTo = useRef((value: number) => {
    offset.current = value;
    Animated.timing(lift, {
      toValue: value,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }).current;

  const reveal = useRef(() => {
    const top = keyboardTop.current;
    if (top === null || !focused.current) {
      return;
    }
    focused.current.measureInWindow((_x, y, _width, height) => {
      // The measured position includes any slide already in place.
      const bottom = y + height - offset.current;
      slideTo(Math.min(0, top - GAP - bottom));
    });
  }).current;

  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(
      ios ? 'keyboardWillShow' : 'keyboardDidShow',
      event => {
        keyboardTop.current = event.endCoordinates.screenY;
        reveal();
      },
    );
    const hide = Keyboard.addListener(
      ios ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        keyboardTop.current = null;
        slideTo(0);
      },
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [reveal, slideTo]);

  const focus = useRef((field: ViewInstance | null) => {
    focused.current = field;
    // For when the keyboard is already open from another field.
    reveal();
  }).current;

  return {lift, focus};
};
