import Constants, { ExecutionEnvironment } from 'expo-constants';

export type Capability = 'healthkit' | 'push' | 'widget' | 'appleSignIn' | 'googleSignIn' | 'purchases';

// Expo Go has none of these native modules. A feature whose capability is false is hidden, never stubbed.
// Each flag flips to true when its native module is added (Phase 4).
const BUILT_IN: Record<Capability, boolean> = {
  healthkit: false,
  push: false,
  widget: false,
  appleSignIn: false,
  googleSignIn: false,
  purchases: false,
};

export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function can(c: Capability, expoGo = isExpoGo): boolean {
  return !expoGo && BUILT_IN[c];
}
