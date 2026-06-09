import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button, SafeAreaView, Platform, StatusBar } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useSettings } from '../src/context/SettingsContext';

const SITE = 'https://avtotestu.uz';

export default function WebViewScreen() {
  const { dark } = useSettings();
  const theme = dark ? darkStyles : lightStyles;
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    // Open external browser as fallback for WebView
    (async () => {
      try {
        await WebBrowser.openBrowserAsync(SITE);
        setOpened(true);
      } catch (e) {
        setOpened(false);
      }
    })();
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, theme.container]}>
      <View style={styles.container}>
        {!opened ? (
          <>
            <Text style={[styles.text, theme.text]}>Ochiq brauzer ochilmoqda...</Text>
            <ActivityIndicator />
            <Button title="Open website" onPress={() => WebBrowser.openBrowserAsync(SITE)} />
          </>
        ) : (
          <View style={styles.center}>
            <Text style={[styles.text, theme.text]}>Sahifa tashqi brauzerda ochildi.</Text>
            <Button title="Open again" onPress={() => WebBrowser.openBrowserAsync(SITE)} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: { flex: 1, padding: 16 },
  center: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  text: { marginBottom: 12 },
});

const lightStyles = {
  container: { backgroundColor: '#fff' } as any,
  text: { color: '#0f172a' } as any,
};

const darkStyles = {
  container: { backgroundColor: '#071028' } as any,
  text: { color: '#fff' } as any,
};

