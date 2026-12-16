import { Finance } from "../finance/context";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { useState, useEffect } from "react";
import { View, Text, Alert } from "react-native";
import { useFonts } from "expo-font";
import { Anton_400Regular } from "@expo-google-fonts/anton/400Regular";
import { Montserrat_500Medium } from "@expo-google-fonts/montserrat/500Medium";
import { Montserrat_700Bold } from "@expo-google-fonts/montserrat/700Bold";
import Feather from "@expo/vector-icons/Feather";
import { Context, Preferences, read, write } from "../preferences";
import { ink, Mark, paper } from "../ui";
export default function Layout() {
  const [fonts, fontError] = useFonts({
    Anton: Anton_400Regular,
    Body: Montserrat_500Medium,
    Bold: Montserrat_700Bold,
    ...Feather.font,
  });
  const [prefs, set] = useState<Preferences>();
  const [error, fail] = useState(false);
  const [busy, setBusy] = useState(false);
  function load() {
    read()
      .then(set)
      .catch(() => fail(true));
  }
  useEffect(load, []);
  async function save(p: Preferences) {
    if (busy) return;
    setBusy(true);
    try {
      await write(p);
      set(p);
    } catch {
      Alert.alert("Could not save", "Check free storage and try again.");
    } finally {
      setBusy(false);
    }
  }
  if (!fonts || !prefs)
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: ink,
        }}
      >
        <Mark size={140} />
        <Text
          style={{ color: paper, padding: 20 }}
          onPress={
            error
              ? () => {
                  fail(false);
                  load();
                }
              : undefined
          }
        >
          {fontError
            ? "Fonts unavailable. Restart the app."
            : error
              ? "Could not read settings. Tap to retry."
              : "UNHAUL."}
        </Text>
      </View>
    );
  return (
    <Context.Provider value={{ prefs, save, busy }}>
      <Finance>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: paper },
          }}
        >
          <Stack.Protected guard={!prefs.complete}>
            <Stack.Screen name="welcome" />
          </Stack.Protected>
          <Stack.Protected guard={prefs.complete}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="about" />
            <Stack.Screen name="entry" />
            <Stack.Screen name="history" />
            <Stack.Screen name="want" />
            <Stack.Screen name="receipts" />
            <Stack.Screen name="calculator" />
            <Stack.Screen name="reuse" />
            <Stack.Screen name="reviews" />
            <Stack.Screen name="insights" />
            <Stack.Screen name="challenges" />
            <Stack.Screen name="inventory" />
            <Stack.Screen name="reminders" />
            <Stack.Screen name="privacy" />
            <Stack.Screen name="help" />
          </Stack.Protected>
        </Stack>
      </Finance>
    </Context.Provider>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: ink,
        padding: 24,
        justifyContent: "center",
        gap: 20,
      }}
    >
      <Mark size={90} />
      <Text accessibilityRole="header" style={{ fontSize: 24, color: paper }}>
        UNHAUL.
      </Text>
      <Text style={{ color: paper, fontSize: 17 }}>
        We could not display this screen. Try again or restart the app. Keep
        your device data intact.
      </Text>
      <Text
        accessibilityRole="button"
        onPress={retry}
        style={{ backgroundColor: paper, color: ink, padding: 18 }}
      >
        Try again
      </Text>
    </View>
  );
}
