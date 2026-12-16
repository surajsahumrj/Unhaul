import { Finance } from "../finance/context";
import { router, Stack, type ErrorBoundaryProps } from "expo-router";
import { useState, useEffect } from "react";
import { View, Text, Alert, Pressable, ActivityIndicator } from "react-native";
import { useFonts } from "expo-font";
import { Anton_400Regular } from "@expo-google-fonts/anton/400Regular";
import { Montserrat_500Medium } from "@expo-google-fonts/montserrat/500Medium";
import { Montserrat_600SemiBold } from "@expo-google-fonts/montserrat/600SemiBold";
import { Montserrat_700Bold } from "@expo-google-fonts/montserrat/700Bold";
import Feather from "@expo/vector-icons/Feather";
import { AuthProvider, useAuth } from "../auth/context";
import { accountDatabaseName } from "../auth/identity";
import { accountPreferences, Context, Preferences } from "../preferences";
import { Action, ink, lime, Mark, Page, paper } from "../ui";
import { colors } from "../theme";
export default function Layout() {
  const [fonts, fontError] = useFonts({
    Anton: Anton_400Regular,
    Body: Montserrat_500Medium,
    Semi: Montserrat_600SemiBold,
    Bold: Montserrat_700Bold,
    ...Feather.font,
  });
  return (
    <AuthProvider>
      <RootLayout fonts={fonts} fontError={fontError} />
    </AuthProvider>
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
  // Missing fonts must never block the app: continue with system fonts.
  if ((!fonts && !fontError) || !auth.ready) return <Splash />;
  if (auth.sessionError)
    return (
      <Page dark full>
        <Mark size={90} />
        <Text style={{ color: paper, fontSize: 17, lineHeight: 25 }}>
          We couldn’t restore your secure sign-in ({auth.sessionError}). Your
          account records stay locked until it is restored. Guest records are
          kept separately.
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
  useEffect(() => {
    if (fontError) console.warn("Brand fonts unavailable; using system fonts.", fontError);
  }, [fontError]);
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
  if (!prefs && !error) return <Splash />;
  if (!prefs)
    return (
      <Page dark full>
        <Mark size={100} />
        <Text style={{ color: paper, fontSize: 17, lineHeight: 25 }}>
          Could not read your settings on this device. Your records have not
          been changed.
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
          </Stack.Protected>
          <Stack.Screen name="reset-password" />
        </Stack>
        <RecoveryRoute />
      </Finance>
    </Context.Provider>
  );
}

/** Brand loading screen, matching the native navy splash. */
function Splash() {
  return (
    <View
      accessibilityLabel="Opening UNHAUL"
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 28,
        backgroundColor: ink,
      }}
    >
      <Mark size={150} />
      <ActivityIndicator color={lime} />
    </View>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  // Uses only system text so it still renders if fonts failed to load.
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
      <Text accessibilityRole="header" style={{ fontSize: 26, color: paper, fontWeight: "700" }}>
        Something went wrong.
      </Text>
      <Text style={{ color: colors.mutedOnDark, fontSize: 17, lineHeight: 25 }}>
        This screen could not be displayed. Your saved records are untouched.
        Try again, or close and reopen UNHAUL.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={retry}
        style={({ pressed }) => ({
          backgroundColor: lime,
          minHeight: 56,
          borderRadius: 6,
          justifyContent: "center",
          paddingHorizontal: 18,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Text style={{ color: ink, fontSize: 16, fontWeight: "700" }}>Try again</Text>
      </Pressable>
    </View>
  );
}

function RecoveryRoute() {
  const { recovering } = useAuth();
  useEffect(() => {
    if (recovering) router.replace("/reset-password");
  }, [recovering]);
  return null;
}
