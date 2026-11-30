import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { useColors } from './theme';

// Native stack with iOS large titles; used by every tab and the auth flow.
export function LargeTitleStack({ children }: { children?: React.ReactNode }) {
  const c = useColors();
  const ios = Platform.OS === 'ios';
  return (
    <Stack
      screenOptions={{
        headerLargeTitle: true,
        headerTransparent: ios,
        headerBlurEffect: ios ? 'systemChromeMaterial' : undefined,
        headerLargeStyle: { backgroundColor: c.bg },
        headerShadowVisible: false,
        headerTintColor: c.tint,
        headerTitleStyle: { color: c.label },
        headerStyle: ios ? undefined : { backgroundColor: c.bg },
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      {children}
    </Stack>
  );
}
