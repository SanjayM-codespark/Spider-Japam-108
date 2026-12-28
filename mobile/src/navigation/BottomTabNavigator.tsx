import React from 'react';
import {BottomTabBarProps, createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StyleSheet, ViewStyle} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import {goldPalette} from '../theme/gold';
import AppTabBar, {TabName} from '../components/AppTabBar/AppTabBar';

import CounterScreen from '../screens/CounterScreen/CounterScreen';
import ReportScreen from '../screens/ReportScreen/ReportScreen';
import SacredLibraryScreen from '../screens/SacredLibraryScreen/SacredLibraryScreen';
import PanchangamScreen from '../screens/PanchangamScreen/PanchangamScreen';
import SettingsScreen from '../screens/SettingsScreen/SettingsScreen';

const Tab = createBottomTabNavigator();

/**
 * A screen hides the bar, or recolours it, through its tabBarStyle option, as
 * the counter does for immersive mode and its colour themes.
 */
const renderTabBar = ({state, descriptors, navigation}: BottomTabBarProps) => {
  const route = state.routes[state.index];
  const style = StyleSheet.flatten(
    descriptors[route.key].options.tabBarStyle,
  ) as ViewStyle | undefined;
  if (style?.display === 'none') {
    return null;
  }
  return (
    <AppTabBar
      active={route.name as TabName}
      backgroundColor={style?.backgroundColor as string | undefined}
      onSelect={name => {
        const target = state.routes.find(item => item.name === name)!;
        const event = navigation.emit({
          type: 'tabPress',
          target: target.key,
          canPreventDefault: true,
        });
        if (route.name !== name && !event.defaultPrevented) {
          navigation.navigate(name);
        }
      }}
    />
  );
};

const BottomTabNavigator: React.FC = () => {
  const {colors, isDark} = useTheme();

  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        sceneStyle: {backgroundColor: goldPalette(isDark, colors).screen},
      }}>
      <Tab.Screen name="Counter" component={CounterScreen} />
      <Tab.Screen name="Report" component={ReportScreen} />
      <Tab.Screen name="Library" component={SacredLibraryScreen} />
      <Tab.Screen name="Panchangam" component={PanchangamScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
