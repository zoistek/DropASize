import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

// Keep the native launch surface and this first frame identical. The native-driver
// pulse continues while the HTML parses, restores the session and mounts its UI.
export default function StartupOverlay({ ready, onRetry }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const [hidden, setHidden] = useState(false);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.045, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [pulse]);
  useEffect(() => {
    if (ready) {
      const fade = Animated.timing(opacity, { toValue: 0, duration: 240, useNativeDriver: true });
      fade.start(({ finished }) => { if (finished) setHidden(true); });
      return () => fade.stop();
    }
    // A slow/offline startup must offer recovery, never reveal an unfinished page.
    const timer = setTimeout(() => setSlow(true), 20000);
    return () => clearTimeout(timer);
  }, [ready, opacity]);
  if (hidden) return null;
  return <Animated.View style={[styles.cover, { opacity }]} accessibilityLabel="Loading DropASize">
    <Animated.View style={{ transform: [{ scale: pulse }] }}>
      <Image source={require('../assets/splash-icon.png')} style={styles.logo} resizeMode="contain"
        onLoad={() => { requestAnimationFrame(() => SplashScreen.hideAsync().catch(() => {})); }} />
    </Animated.View>
    {slow && !ready && <View style={styles.recovery}>
      <Text style={styles.text}>Taking longer than usual. Check your connection and try again.</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}><Text style={styles.buttonText}>Try again</Text></Pressable>
    </View>}
  </Animated.View>;
}
const styles = StyleSheet.create({
  cover: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  logo: { width: 300, height: 300 },
  recovery: { position: 'absolute', bottom: 44, left: 28, right: 28, alignItems: 'center' },
  text: { color: '#0F2418', textAlign: 'center', fontSize: 14 },
  button: { marginTop: 14, paddingVertical: 12, paddingHorizontal: 28, borderRadius: 24, backgroundColor: '#0E351D' },
  buttonText: { color: '#FFFFFF', fontWeight: '600' },
});
