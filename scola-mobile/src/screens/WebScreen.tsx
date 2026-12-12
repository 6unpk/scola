import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Platform, StyleSheet, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { API_BASE, APP_UA, WEB_BASE, colors } from '../config';
import { AUTH_BRIDGE, syncFromWeb } from '../auth';

const NO_ZOOM = `(function(){function fix(){var m=document.querySelector('meta[name=viewport]');var c='width=device-width, initial-scale=1, maximum-scale=1';if(m&&m.getAttribute('content')!==c)m.setAttribute('content',c)}fix();setInterval(fix,1000)})();`;
const AUTH_PAGE = /^\/(login|register|auth\/kakao)/;

async function appleLogin() {
  const cred = await AppleAuthentication.signInAsync({
    requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
  });
  const name = [cred.fullName?.familyName, cred.fullName?.givenName].filter(Boolean).join('');
  const res = await fetch(`${API_BASE}/api/v1/auth/apple`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ identity_token: cred.identityToken, name }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? 'Apple 로그인에 실패했습니다.');
  const { user, token } = body.data;
  return `(function(){localStorage.setItem('scola-remember','1');localStorage.setItem('scola-auth',${JSON.stringify(JSON.stringify({ state: { user, token }, version: 0 }))});var r=new URLSearchParams(location.search).get('redirect');location.replace(r&&r.charAt(0)==='/'&&r.charAt(1)!=='/'?r:'/')})();true;`;
}

export default function WebScreen({ path }: { path: string }) {
  const nav = useNavigation();
  const ref = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!canGoBack) return false;
        ref.current?.goBack();
        return true;
      });
      return () => sub.remove();
    }, [canGoBack]),
  );

  const onShouldStart = (req: ShouldStartLoadRequest) => {
    if (req.url.startsWith(WEB_BASE) || req.url.startsWith('about:')) return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  };

  return (
    <View style={styles.wrap}>
      <WebView
        ref={ref}
        source={{ uri: `${WEB_BASE}${path}` }}
        applicationNameForUserAgent={APP_UA}
        onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
        onLoadEnd={() => setLoading(false)}
        onShouldStartLoadWithRequest={onShouldStart}
        injectedJavaScript={NO_ZOOM + AUTH_BRIDGE}
        onMessage={(e) => {
          try {
            const msg = JSON.parse(e.nativeEvent.data);
            if (msg.type === 'auth' && syncFromWeb(msg.value) && AUTH_PAGE.test(path) && nav.canGoBack()) nav.goBack();
            if (msg.type === 'apple' && Platform.OS === 'ios') {
              appleLogin()
                .then((js) => ref.current?.injectJavaScript(js))
                .catch((err) => { if (err?.code !== 'ERR_REQUEST_CANCELED') Alert.alert('로그인 실패', err?.message ?? 'Apple 로그인에 실패했습니다.'); });
            }
          } catch {}
        }}
        setSupportMultipleWindows={false}
        geolocationEnabled
        allowsBackForwardNavigationGestures
        sharedCookiesEnabled
        style={styles.web}
      />
      {loading && <ActivityIndicator style={styles.spinner} color={colors.primary} size="large" />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.white },
  web: { flex: 1 },
  spinner: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
});
