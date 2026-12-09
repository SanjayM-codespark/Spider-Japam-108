import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import {useTheme} from '../context/ThemeContext';
import {Fonts} from '../theme/fonts';
import {goldPalette} from '../theme/gold';
import {Colors} from '../theme/colors';
import {TAB_BAR_COLORS, floatingTabBarStyle, tabBarSpace} from './tabBar';

import CounterScreen from '../screens/CounterScreen/CounterScreen';
import ReportScreen from '../screens/ReportScreen/ReportScreen';
import SacredLibraryScreen from '../screens/SacredLibraryScreen/SacredLibraryScreen';
import SettingsScreen from '../screens/SettingsScreen/SettingsScreen';

const Tab = createBottomTabNavigator();

type IconName = React.ComponentProps<typeof MaterialDesignIcons>['name'];

type TabIconProps = {
  focused: boolean;
  color: string;
  size: number;
  active: IconName;
  inactive: IconName;
};

const TabIcon = ({focused, color, size, active, inactive}: TabIconProps) => (
  <MaterialDesignIcons
    name={focused ? active : inactive}
    size={size}
    color={color}
  />
);

const renderCounterIcon = ({focused, color, size}: Omit<TabIconProps, 'active' | 'inactive'>) => (
  <TabIcon focused={focused} color={color} size={size} active="om" inactive="om" />
);

const renderReportIcon = ({focused, color, size}: Omit<TabIconProps, 'active' | 'inactive'>) => (
  <TabIcon
    focused={focused}
    color={color}
    size={size}
    active="chart-box"
    inactive="chart-box-outline"
  />
);

const renderLibraryIcon = ({focused, color, size}: Omit<TabIconProps, 'active' | 'inactive'>) => (
  <TabIcon
    focused={focused}
    color={color}
    size={size}
    active="book-open-page-variant"
    inactive="book-open-page-variant-outline"
  />
);

const renderSettingsIcon = ({focused, color, size}: Omit<TabIconProps, 'active' | 'inactive'>) => (
  <TabIcon focused={focused} color={color} size={size} active="cog" inactive="cog-outline" />
);

/** The tab's name, with a small dot under it while the tab is selected. */
const renderLabel =
  (label: string) =>
  ({focused, color}: {focused: boolean; color: string}) => (
    <View style={styles.labelWrap}>
      <Text style={[styles.tabBarLabel, {color}]} numberOfLines={1} ellipsizeMode="clip">
        {label}
      </Text>
      <View style={[styles.dot, focused ? {backgroundColor: color} : styles.dotHidden]} />
    </View>
  );

const BottomTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {colors, isDark} = useTheme();
  const bar = isDark ? TAB_BAR_COLORS.dark : TAB_BAR_COLORS.light;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: bar.active,
        tabBarInactiveTintColor: bar.inactive,
        tabBarStyle: floatingTabBarStyle(insets.bottom, bar.background, bar.border),
        // The bar floats over the screens, so they stop short of it.
        sceneStyle: {
          backgroundColor: goldPalette(isDark, colors).screen,
          paddingBottom: tabBarSpace(insets.bottom),
        },
        tabBarHideOnKeyboard: true,
      }}>
      <Tab.Screen
        name="Counter"
        component={CounterScreen}
        options={{
          tabBarLabel: renderLabel('Counter'),
          tabBarIcon: renderCounterIcon,
          // The counter pads itself, so its theme and background image run
          // behind the floating bar.
          sceneStyle: {backgroundColor: Colors.background},
        }}
      />
      <Tab.Screen
        name="Report"
        component={ReportScreen}
        options={{
          tabBarLabel: renderLabel('Reports'),
          tabBarIcon: renderReportIcon,
        }}
      />
      <Tab.Screen
        name="Library"
        component={SacredLibraryScreen}
        options={{
          tabBarLabel: renderLabel('Sacred Library'),
          tabBarIcon: renderLibraryIcon,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: renderLabel('Settings'),
          tabBarIcon: renderSettingsIcon,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  labelWrap: {
    alignItems: 'center',
    minWidth: 90,
    gap: 3,
  },
  tabBarLabel: {
    fontFamily: Fonts.medium,
    fontSize: 11,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  dotHidden: {
    backgroundColor: 'transparent',
  },
});

export default BottomTabNavigator;
