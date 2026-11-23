import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { REVENUECAT_IOS_KEY } from './config';

export type Capability = 'healthkit' | 'push' | 'widget' | 'appleSignIn' | 'googleSignIn' | 'purchases' | 'speech';

// Expo Go has none of these native modules. A feature whose capability is false is hidden, never stubbed.
// Each flag flips to true when its native module is added and configured.
const BUILT_IN: Record<Capability, boolean> = {
  healthkit: false,
  push: false,
  widget: false,
  appleSignIn: false,
  googleSignIn: false,
  purchases: Platform.OS === 'ios' && REVENUECAT_IOS_KEY !== '',
  speech: true,
};

export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function can(c: Capability, expoGo = isExpoGo): boolean {
  return !expoGo && BUILT_IN[c];
}
