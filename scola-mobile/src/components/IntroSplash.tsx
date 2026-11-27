import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

const SPLASH_BG = '#FBF6EC';
const LOGO_WIDTH = 220;
const HOLD_MS = 2000;

const ITEMS: { src: ImageSourcePropType; r: number }[] = [
  { src: require('../../assets/splash/towel.png'), r: -8 },
  { src: require('../../assets/splash/bucket.png'), r: -10 },
  { src: require('../../assets/splash/milk.png'), r: 6 },
  { src: require('../../assets/splash/hourglass.png'), r: -4 },
  { src: require('../../assets/splash/gauge.png'), r: 8 },
  { src: require('../../assets/splash/egg.png'), r: 12 },
  { src: require('../../assets/splash/mitt.png'), r: -12 },
];

export default function IntroSplash({ onDone }: { onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const sharkW = Math.min(width * 0.34, 150);
  const sharkH = sharkW * (600 / 487);
  const sharkCx = width / 2;
  const sharkCy = height - insets.bottom - 32 - sharkH / 2;
  const arc = Math.min(width * 0.4, 200);
  const itemSize = Math.min(width * 0.13, 64);

  const rise = useRef(new Animated.Value(0)).current;
  const pops = useRef(ITEMS.map(() => new Animated.Value(0))).current;
  const bob = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(onDone);
  };

  useEffect(() => {
    SplashScreen.hide();
    Animated.sequence([
      Animated.spring(rise, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
      Animated.stagger(60, pops.map((v) => Animated.spring(v, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }))),
    ]).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 550, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 550, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();
    const t = setTimeout(finish, HOLD_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={finish}>
        <Animated.Image
          source={require('../../assets/logo.png')}
          resizeMode="contain"
          style={{
            position: 'absolute',
            width: LOGO_WIDTH,
            height: LOGO_WIDTH * (423 / 1497),
            left: width / 2 - LOGO_WIDTH / 2,
            top: height / 2 - (LOGO_WIDTH * (423 / 1497)) / 2,
          }}
        />
        {ITEMS.map((it, i) => {
          const a = Math.PI + (Math.PI * i) / (ITEMS.length - 1);
          return (
            <Animated.Image
              key={i}
              source={it.src}
              resizeMode="contain"
              style={{
                position: 'absolute',
                width: itemSize,
                height: itemSize,
                left: sharkCx + arc * Math.cos(a) - itemSize / 2,
                top: sharkCy + arc * 0.85 * Math.sin(a) - itemSize / 2,
                opacity: pops[i],
                transform: [
                  { scale: pops[i].interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
                  { rotate: `${it.r}deg` },
                ],
              }}
            />
          );
        })}
        <Animated.Image
          source={require('../../assets/splash/shark.png')}
          resizeMode="contain"
          style={{
            position: 'absolute',
            width: sharkW,
            height: sharkH,
            left: sharkCx - sharkW / 2,
            top: sharkCy - sharkH / 2,
            transform: [
              { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [sharkH + insets.bottom + 40, 0] }) },
              { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
              { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] }) },
            ],
          }}
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: SPLASH_BG, zIndex: 100 },
});
