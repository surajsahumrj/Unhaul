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
export const ink = "#111111",
  paper = "#F4EBDD",
  lime = "#C5F040",
  pad = 20;
export type Icon = React.ComponentProps<typeof Feather>["name"];
export function Copy({
  children,
  size = 15,
  color = ink,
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
      <Feather accessible={false} name={icon} size={21} />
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
        placeholderTextColor="#605B55"
        maxLength={32}
        autoCapitalize="words"
        style={{
          borderBottomWidth: 2,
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
      source={require("./assets/pause.png")}
      style={{ width: size, height: size }}
    />
  );
}
