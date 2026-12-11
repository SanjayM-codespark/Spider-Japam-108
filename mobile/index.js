/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { registerPushBackground } from './src/services/push';
import { name as appName } from './app.json';

registerPushBackground();
AppRegistry.registerComponent(appName, () => App);
