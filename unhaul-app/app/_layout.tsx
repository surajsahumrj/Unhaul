import { Finance } from "../finance/context";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { useState, useEffect } from "react";
import { View, Text, Alert } from "react-native";
import { useFonts } from "expo-font";
import { Anton_400Regular } from "@expo-google-fonts/anton/400Regular";
import { Montserrat_500Medium } from "@expo-google-fonts/montserrat/500Medium";
import { Montserrat_700Bold } from "@expo-google-fonts/montserrat/700Bold";
import Feather from "@expo/vector-icons/Feather";
import { AuthProvider, useAuth } from "../auth/context";
import { accountDatabaseName } from "../auth/identity";
import { accountPreferences, Context, Preferences } from "../preferences";
import { Action, ink, Mark, Page, paper } from "../ui";
export default function Layout() {
  const [fonts, fontError] = useFonts({
    Anton: Anton_400Regular,
    Body: Montserrat_500Medium,
    Bold: Montserrat_700Bold,
    ...Feather.font,
  });
  return (
    <AuthProvider>
      <RootLayout fonts={fonts} fontError={fontError} />
    </AuthProvider>
  );
}

function Loading({ error = false }: { error?: boolean }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: ink,
      }}
    >
      <Mark size={138} />
      {error && (
        <Text style={{ color: paper, padding: 20 }}>
          Fonts unavailable. Restart the app.
        </Text>
      )}
    </View>
  );
}

function RootLayout({
  fonts,
  fontError,
}: {
  fonts: boolean;
  fontError: Error | null;
}) {
  const auth = useAuth();
  const userId = auth.user?.id ?? null;
  if (!fonts || !auth.ready) return <Loading error={!!fontError} />;
  if (auth.sessionError)
    return (
      <Page dark full>
        <Mark size={90} />
        <Text style={{ color: paper }}>
          {auth.sessionError} Account data will not open until session
          restoration succeeds.
        </Text>
        <Action title="Retry secure session" onPress={auth.retry} />
        <Action
          title="Continue with separate Guest data"
          plain
          onPress={auth.continueAsGuest}
        />
      </Page>
    );
  return (
    <PreferencesRoot
      key={userId ?? "guest"}
      userId={userId}
      fontError={fontError}
    />
  );
}

function PreferencesRoot({
  userId,
  fontError,
}: {
  userId: string | null;
  fontError: Error | null;
}) {
  const [prefs, setPrefs] = useState<Preferences>();
  const [error, fail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    void accountPreferences(userId)
      .read()
      .then((next) => {
        if (!active) return;
        setPrefs(next);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        console.error("Could not read local preferences.", cause);
        fail(true);
      });
    return () => {
      active = false;
    };
  }, [attempt, userId]);
  async function save(p: Preferences) {
    if (busy) return;
    setBusy(true);
    try {
      await accountPreferences(userId).write(p);
      setPrefs(p);
    } catch (cause) {
      console.error("Could not save local preferences.", cause);
      Alert.alert("Could not save", "Check free storage and try again.");
    } finally {
      setBusy(false);
    }
  }
  if (!prefs && !error && !fontError) return <Loading />;
  if (!prefs)
    return (
      <Page dark full>
        <Mark size={100} />
        <Text style={{ color: paper }}>
          {error
            ? "Could not read local settings."
            : fontError
              ? "Fonts unavailable. Restart the app."
              : null}
        </Text>
        {error && (
          <Action
            title="Retry settings"
            onPress={() => {
              fail(false);
              retry((current) => current + 1);
            }}
          />
        )}
      </Page>
    );
  return (
    <Context.Provider value={{ prefs, save, busy }}>
      <Finance
        databaseName={accountDatabaseName(userId)}
        userId={userId}
        preferences={prefs}
        onPreferencesPulled={setPrefs}
      >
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
            <Stack.Screen name="account" />
            <Stack.Screen name="reset-password" />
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
        Screen unavailable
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
