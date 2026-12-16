import { PropsWithChildren } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  TextInput,
  Platform,
  useWindowDimensions,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { StatusBar } from "expo-status-bar";
const primary = "#1F253D";
export const colors = {
  primary,
  accent: "#C5F040",
  background: "#F4EBDD",
  surface: "#FFFFFF",
  textPrimary: primary,
  textSecondary: "#55596B",
  border: primary,
  divider: "#666D85",
  track: "#454D68",
  trackLight: "#D8CDBC",
  success: "#216347",
  warning: "#834400",
  error: "#A32435",
} as const;
export const ink = colors.primary,
  paper = colors.background,
  lime = colors.accent,
  pad = 20;
export type Icon = React.ComponentProps<typeof Feather>["name"];
export function Copy({
  children,
  size = 15,
  color = colors.textPrimary,
  bold = false,
  display = false,
}: PropsWithChildren<{
  size?: number;
  color?: string;
  bold?: boolean;
  display?: boolean;
}>) {
  return (
    <Text
      style={{
        flexShrink: 1,
        maxWidth: "100%",
        fontFamily: display ? "Anton" : bold ? "Bold" : "Body",
        fontSize: size,
        lineHeight: Math.ceil(size * (display ? 1.25 : 1.45)),
        color,
        letterSpacing: bold ? 0.6 : 0,
      }}
    >
      {children}
    </Text>
  );
}
export function Label({
  children,
  color,
}: PropsWithChildren<{ color?: string }>) {
  return (
    <Copy bold size={12} color={color}>
      {children}
    </Copy>
  );
}
export function Row({ children }: PropsWithChildren) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        flexWrap: "wrap",
      }}
    >
      {children}
    </View>
  );
}
export function Page({
  children,
  dark = false,
  full = false,
}: PropsWithChildren<{ dark?: boolean; full?: boolean }>) {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: dark ? ink : paper }}
      edges={full ? undefined : ["top", "left", "right"]}
    >
      <StatusBar style={dark ? "light" : "dark"} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          removeClippedSubviews={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            padding: pad,
            gap: 18,
            width: "100%",
            maxWidth: 660,
            alignSelf: "center",
          }}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Title({
  children,
  dark = false,
}: PropsWithChildren<{ dark?: boolean }>) {
  const { width } = useWindowDimensions();
  return (
    <Copy display size={Math.min(64, width * 0.136)} color={dark ? paper : ink}>
      {children}
    </Copy>
  );
}
export function Panel({
  children,
  backgroundColor = paper,
}: PropsWithChildren<{ backgroundColor?: string }>) {
  return (
    <View
      style={{
        backgroundColor,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: colors.border,
        padding: 16,
        gap: 10,
      }}
    >
      {children}
    </View>
  );
}
export function Action({
  title,
  onPress,
  icon = "arrow-right",
  plain = false,
}: {
  title: string;
  onPress: () => void;
  icon?: Icon;
  plain?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.65 : 1,
        backgroundColor: plain ? paper : lime,
        borderRadius: 5,
        borderWidth: 1.5,
        borderColor: colors.border,
        minHeight: 56,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      })}
    >
      <View style={{ flex: 1 }}>
        <Copy bold>{title}</Copy>
      </View>
      <Feather accessible={false} name={icon} color={ink} size={21} />
    </Pressable>
  );
}
export function NameField({
  value,
  change,
}: {
  value: string;
  change: (s: string) => void;
}) {
  return (
    <>
      <Label>NAME · OPTIONAL</Label>
      <TextInput
        accessibilityLabel="Optional name"
        value={value}
        onChangeText={change}
        placeholder="Your first name"
        placeholderTextColor={colors.textSecondary}
        maxLength={32}
        autoCapitalize="words"
        style={{
          borderBottomWidth: 2,
          borderColor: colors.border,
          paddingVertical: 14,
          fontFamily: "Body",
          fontSize: 18,
          color: ink,
        }}
      />
    </>
  );
}
export function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <Panel>
      <Copy bold>{title}</Copy>
      <Copy>{detail}</Copy>
    </Panel>
  );
}
export function Mark({ size = 48 }: { size?: number }) {
  return (
    <Image
      accessibilityLabel="UNHAUL"
      source={require("./assets/branding/symbol.png")}
      resizeMode="contain"
      fadeDuration={0}
      style={{ width: size, maxWidth: "100%", aspectRatio: 2825 / 2535 }}
    />
  );
}

export function Wordmark({
  width = 144,
  onLoad,
  onError,
}: {
  width?: number;
  onLoad?: () => void;
  onError?: () => void;
}) {
  return (
    <Image
      accessibilityLabel="UNHAUL"
      source={require("./assets/branding/wordmark.png")}
      resizeMode="contain"
      fadeDuration={0}
      onLoad={onLoad}
      onError={onError}
      style={{ width, maxWidth: "100%", aspectRatio: 4794 / 1686 }}
    />
  );
}

export function BrandHeader({ label }: { label: string }) {
  return (
    <Row>
      <Wordmark width={116} />
      <Label>{label}</Label>
    </Row>
  );
}
