import { PropsWithChildren, useEffect } from "react";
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
  BackHandler,
  Switch,
  type TextStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { StatusBar } from "expo-status-bar";
import {
  border,
  colors,
  fluid,
  fonts,
  radius,
  size,
  space,
  type,
} from "./theme";

export const ink = colors.blue,
  paper = colors.beige,
  lime = colors.maize,
  pad = space.screen;
export type Icon = React.ComponentProps<typeof Feather>["name"];
export type Tone = "accent" | "link" | "primary" | "secondary" | "danger";

export function Copy({
  children,
  size: fontSize = type.body,
  color = colors.text,
  bold = false,
  display = false,
  align,
}: PropsWithChildren<{
  size?: number;
  color?: string;
  bold?: boolean;
  display?: boolean;
  align?: TextStyle["textAlign"];
}>) {
  return (
    <Text
      maxFontSizeMultiplier={display ? type.displayScaleCap : undefined}
      style={{
        flexShrink: 1,
        maxWidth: "100%",
        fontFamily: display || bold ? fonts.bold : fonts.body,
        fontSize: display ? Math.min(34, fontSize) : fontSize,
        lineHeight: Math.ceil(display ? Math.min(34, fontSize) * 1.3 : fontSize * 1.5),
        color,
        letterSpacing: display ? 0.3 : 0,
        textAlign: align,
      }}
    >
      {children}
    </Text>
  );
}
export function Label({
  children,
  color = colors.muted,
}: PropsWithChildren<{ color?: string }>) {
  return (
    <Text
      style={{
        flexShrink: 1,
        maxWidth: "100%",
        fontFamily: fonts.bold,
        fontSize: type.label,
        lineHeight: Math.ceil(type.label * 1.5),
        letterSpacing: 0.45,
        color,
      }}
    >
      {children}
    </Text>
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
            paddingHorizontal: pad,
            paddingTop: space.lg,
            paddingBottom: space.xxl,
            gap: space.section,
            width: "100%",
            maxWidth: size.maxContent,
            alignSelf: "center",
          }}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
/** Screen title. Anton, fluid between the title min and max sizes. */
export function Title({
  children,
  dark = false,
}: PropsWithChildren<{ dark?: boolean }>) {
  const { width } = useWindowDimensions();
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={type.displayScaleCap}
      style={{
        fontFamily: fonts.bold,
        fontSize: fluid(width, type.title.min, type.title.max, 0.09),
        lineHeight: Math.ceil(
          fluid(width, type.title.min, type.title.max, 0.09) * 1.15,
        ),
        letterSpacing: 0.3,
        color: dark ? colors.white : ink,
        flexShrink: 1,
      }}
    >
      {typeof children === "string" && children === children.toUpperCase() ? children[0] + children.slice(1).toLowerCase().replace(/\.$/, "").replace(/unhaul/g, "UNHAUL").replace(/sdg/g, "SDG") : children}
    </Text>
  );
}
/** Campaign statement, larger than a screen title. */
export function Statement({
  children,
  color = ink,
}: PropsWithChildren<{ color?: string }>) {
  const { width } = useWindowDimensions();
  const fontSize = fluid(width, type.display.min, type.display.max, 0.1);
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={type.displayScaleCap}
      style={{
        fontFamily: fonts.display,
        fontSize,
        lineHeight: Math.ceil(fontSize * 1.12),
        letterSpacing: 0.3,
        color,
        flexShrink: 1,
      }}
    >
      {children}
    </Text>
  );
}
/** Section heading inside a screen (Montserrat bold). */
export function Heading({
  children,
  color = ink,
}: PropsWithChildren<{ color?: string }>) {
  return (
    <Text
      accessibilityRole="header"
      style={{
        fontFamily: fonts.bold,
        fontSize: type.card,
        lineHeight: Math.ceil(type.card * 1.35),
        color,
        flexShrink: 1,
      }}
    >
      {children}
    </Text>
  );
}
export function Panel({
  children,
  backgroundColor = colors.white,
}: PropsWithChildren<{ backgroundColor?: string }>) {

  return (
    <View
      style={{
        backgroundColor,
        borderRadius: radius.md,
        borderWidth: 0,
        padding: space.lg,
        gap: 10,
      }}
    >
      {children}
    </View>
  );
}
const toneStyle = {
  primary: { background: ink, border: ink, text: colors.white },
  accent: { background: lime, border: lime, text: colors.text },
  link: { background: "transparent", border: "transparent", text: ink },
  secondary: { background: colors.white, border: colors.white, text: ink },
  danger: {
    background: "transparent",
    border: colors.danger,
    text: colors.danger,
  },
} as const;
export function Action({
  title,
  onPress,
  icon = "arrow-right",
  plain = false,
  tone,
  disabled = false,
  hint,
}: {
  title: string;
  onPress: () => void;
  icon?: Icon;
  plain?: boolean;
  tone?: Tone;
  disabled?: boolean;
  hint?: string;
}) {
  const style = toneStyle[tone ?? (plain ? "secondary" : "primary")];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
        backgroundColor: style.background,
        borderRadius: radius.sm,
        borderWidth: border.regular,
        borderColor: style.border,
        minHeight: tone === "link" ? 48 : size.button,
        paddingHorizontal: tone === "link" ? 0 : space.lg,
        paddingVertical: space.md,
        flexDirection: "row",
        alignItems: "center",
        gap: space.sm,
      })}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: fonts.bold,
            fontSize: type.button,
            lineHeight: Math.ceil(type.button * 1.4),
            color: style.text,
          }}
        >
          {title}
        </Text>
      </View>
      <Feather
        accessible={false}
        name={icon}
        size={size.icon}
        color={style.text}
      />
    </Pressable>
  );
}
/** Compact back control for stacked screens (48 dp touch target). */
export function BackLink({
  onPress,
  title = "Back",
}: {
  onPress: () => void;
  title?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({
        alignSelf: "flex-start",
        minHeight: size.touch,
        minWidth: size.touch,
        paddingRight: space.md,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Feather
        accessible={false}
        name="arrow-left"
        size={size.iconLarge}
        color={ink}
      />
      <Text
        style={{
          fontFamily: fonts.bold,
          fontSize: type.button,
          color: ink,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Input({
  label,
  value,
  change,
  hint = "",
  max = 80,
  multiline = false,
  keyboardType = "default",
  secure = false,
  autoComplete,
  autoCapitalize,
  error,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  hint?: string;
  max?: number;
  multiline?: boolean;
  keyboardType?: "default" | "decimal-pad" | "number-pad" | "email-address";
  secure?: boolean;
  autoComplete?: React.ComponentProps<typeof TextInput>["autoComplete"];
  autoCapitalize?: React.ComponentProps<typeof TextInput>["autoCapitalize"];
  error?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Label color={ink}>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        value={value}
        onChangeText={change}
        keyboardType={keyboardType}
        maxLength={max}
        placeholder={hint}
        placeholderTextColor={colors.placeholder}
        multiline={multiline}
        secureTextEntry={secure}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        autoCorrect={
          secure || keyboardType === "email-address" ? false : undefined
        }
        textAlignVertical={multiline ? "top" : "center"}
        style={{
          fontFamily: fonts.body,
          fontSize: 16,
          color: ink,
          backgroundColor: colors.white,
          paddingHorizontal: space.md,
          paddingVertical: space.md,
          borderWidth: border.regular,
          borderColor: error ? colors.danger : colors.hairline,
          borderRadius: radius.sm,
          minHeight: multiline ? 96 : 52,
        }}
      />
      {!!error && (
        <Copy size={type.support} color={colors.danger}>
          {error}
        </Copy>
      )}
    </View>
  );
}
export function NameField({
  value,
  change,
  dark = false,
}: {
  value: string;
  change: (s: string) => void;
  dark?: boolean;
}) {
  return (
    <>
      <Label color={dark ? colors.mutedOnDark : ink}>NAME · OPTIONAL</Label>
      <TextInput
        accessibilityLabel="Optional name"
        value={value}
        onChangeText={change}
        placeholder="Your first name"
        placeholderTextColor={colors.placeholder}
        maxLength={32}
        autoCapitalize="words"
        style={{
          borderBottomWidth: border.strong,
          borderColor: ink,
          paddingVertical: 14,
          fontFamily: fonts.body,
          fontSize: 18,
          color: ink,
        }}
      />
    </>
  );
}
/** Inline status message: errors, confirmations and cautions. */
export function Notice({
  children,
  tone = "info",
}: PropsWithChildren<{ tone?: "info" | "error" | "success" | "warning" }>) {
  const color = {
    info: ink,
    error: colors.danger,
    success: colors.success,
    warning: colors.warning,
  }[tone];
  const icon: Icon = {
    info: "info",
    error: "alert-circle",
    success: "check-circle",
    warning: "alert-triangle",
  }[tone] as Icon;
  return (
    <View
      accessibilityRole={tone === "error" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: "row",
        gap: space.sm,
        alignItems: "flex-start",
        borderLeftWidth: 4,
        borderColor: color,
        backgroundColor: colors.white,
        padding: space.md,
        borderRadius: radius.sm,
      }}
    >
      <Feather accessible={false} name={icon} size={size.icon} color={color} />
      <View style={{ flex: 1 }}>
        <Copy color={color}>{children}</Copy>
      </View>
    </View>
  );
}
export function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <View
      style={{
        borderWidth: border.regular,
        borderStyle: "dashed",
        borderColor: ink,
        borderRadius: radius.md,
        padding: space.lg,
        gap: 6,
      }}
    >
      <Copy bold>{title}</Copy>
      <Copy color={colors.muted}>{detail}</Copy>
    </View>
  );
}
/** Horizontal progress bar. `ratio` is clamped to 0–1. */
export function Bar({
  ratio,
  dark = false,
  color,
  height = 8,
}: {
  ratio: number;
  dark?: boolean;
  color?: string;
  height?: number;
}) {
  const value = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        overflow: "hidden",
        backgroundColor: dark ? colors.trackOnDark : colors.track,
      }}
    >
      <View
        style={{
          height,
          width: `${value * 100}%`,
          backgroundColor: color ?? (dark ? lime : ink),
        }}
      />
    </View>
  );
}

const symbolSource = require("./assets/branding/unhaul-symbol.png");
const alternateSymbol = require("./assets/branding/unhaul-symbol-2.png");
const logoSource = require("./assets/branding/unhaul-logo.png");

export function Mark({ size = 48, alternate = false }: { size?: number; alternate?: boolean }) {
  return (
    <Image
      accessibilityLabel="UNHAUL symbol"
      source={alternate ? alternateSymbol : symbolSource}
      resizeMode="contain"
      fadeDuration={0}
      style={{ width: size, height: size, flexGrow: 0 }}
    />
  );
}

export function Logo({ width = 112, onLoad, onError }: {
  width?: number;
  onLoad?: () => void;
  onError?: () => void;
}) {
  return (
    <Image
      accessibilityRole="image"
      accessibilityLabel="UNHAUL"
      source={logoSource}
      fadeDuration={0}
      onLoad={onLoad}
      onError={onError}
      resizeMode="contain"
      style={{ width, maxWidth: "100%", aspectRatio: 4759 / 1606 }}
    />
  );
}

export function useHardwareBack(handler: () => boolean) {
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", handler);
    return () => sub.remove();
  }, [handler]);
}

/** Labelled switch: the label wraps beside the switch; its text is the accessible name. */
export function Toggle({
  label,
  value,
  change,
  disabled,
  bold = true,
}: {
  label: string;
  value: boolean;
  change: (value: boolean) => void;
  disabled?: boolean;
  bold?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: space.md,
        minHeight: size.touch,
      }}
    >
      <View style={{ flex: 1 }}>
        <Copy bold={bold}>{label}</Copy>
      </View>
      <Switch
        accessibilityLabel={label}
        disabled={disabled}
        value={value}
        trackColor={{ false: colors.disabled, true: colors.maize }}
        thumbColor={colors.blue}
        onValueChange={change}
      />
    </View>
  );
}
