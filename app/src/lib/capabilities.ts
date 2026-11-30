import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { REVENUECAT_IOS_KEY } from './config';

export type Capability = 'healthkit' | 'push' | 'widget' | 'appleSignIn' | 'googleSignIn' | 'purchases' | 'speech';

const ios = Platform.OS === 'ios';
// Expo Go has none of these native modules (or can't use them with our bundle id), so in Expo Go every
// one is off and its feature is hidden — never stubbed. In a real build they're on where the platform has them.
const BUILT_IN: Record<Capability, boolean> = {
  healthkit: ios,
  push: true,
  widget: ios,
  appleSignIn: ios,
  googleSignIn: true,
  purchases: ios && REVENUECAT_IOS_KEY !== '',
  speech: true,
};

export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function can(c: Capability, expoGo = isExpoGo): boolean {
  return !expoGo && BUILT_IN[c];
}
