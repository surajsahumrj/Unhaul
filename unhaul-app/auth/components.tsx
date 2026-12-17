import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { Action, Copy, Label, Mark, ink, lime, paper } from "../ui";
import { colors, fonts } from "../theme";
import { validate, type Field, type Mode, type Issues } from "./validation";
import { authDiagnostic, friendlyAuthError } from "./errors";

export type Feedback = {
  text: string;
  error?: boolean;
  diagnostic?: string | null;
};
export function AuthDialog({
  feedback,
  close,
}: {
  feedback: Feedback;
  close: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.overlay,
          paddingHorizontal: 16,
          paddingTop: Math.max(16, insets.top),
          paddingBottom: Math.max(16, insets.bottom),
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          accessibilityViewIsModal
          style={{
            backgroundColor: colors.white,
            width: "100%",
            maxWidth: 360,
            maxHeight: "90%",
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}
          >
            <View
              style={{
                alignSelf: "flex-start",
                backgroundColor: ink,
                width: 48, height: 48, alignItems: "center", justifyContent: "center",
                borderRadius: 8,
              }}
            >
              <Mark size={32} />
            </View>
            <Label color={feedback.error ? colors.danger : ink}>
              {feedback.error ? "Needs attention" : "Account"}
            </Label>
            <View accessibilityRole="alert" accessibilityLiveRegion="polite">
              <Copy size={17}>{feedback.text}</Copy>
            </View>
            {!!feedback.diagnostic && (
              <View accessibilityLiveRegion="polite">
                <Copy size={12} color={colors.muted}>
                  Diagnostic: {feedback.diagnostic}
                </Copy>
              </View>
            )}
          </ScrollView>
          <View style={{ padding: 16, paddingTop: 8 }}>
            <Action tone="accent" title="Got it" icon="check" onPress={close} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function useAuthForm(notify: (feedback: Feedback) => void) {
  const fields = useRef<Partial<Record<Field, React.ComponentRef<typeof TextInput> | null>>>({});
  const [issues, setIssues] = useState<Issues>({});
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  function check(
    mode: Mode,
    email: string,
    password?: string,
    confirmation?: string,
  ) {
    const errors = validate(mode, email, password, confirmation);
    setIssues(errors);
    const first = Object.keys(errors)[0] as Field | undefined;
    if (first) fields.current[first]?.focus();
    return !first;
  }
  async function run(
    task: () => Promise<string>,
    onFailure?: (cause: unknown) => void,
  ) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    Keyboard.dismiss();
    try {
      notify({ text: await task() });
    } catch (cause) {
      onFailure?.(cause);
      const text = friendlyAuthError(
        cause,
        "Something went wrong. Please try again.",
      );
      const diagnostic = authDiagnostic(cause);
      if (
        cause &&
        typeof cause === "object" &&
        "code" in cause &&
        cause.code === "weak_password"
      )
        setIssues({ password: text });
      notify({ text, error: true, diagnostic });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function register(field: Field, input: React.ComponentRef<typeof TextInput> | null) { fields.current[field] = input; }
  return { fields, register, issues, setIssues, busy, check, run };
}

export function AuthField({
  form,
  field,
  label,
  value,
  change,
  creating = false,
  next,
  submit,
}: {
  form: ReturnType<typeof useAuthForm>;
  field: Field;
  label: string;
  value: string;
  change: (value: string) => void;
  creating?: boolean;
  next?: Field;
  submit?: () => void;
}) {
  const [visible, show] = useState(false);
  const secret = field !== "email";
  const error = form.issues[field];
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1.5,
          borderRadius: 8,
          backgroundColor: colors.white, borderColor: error ? colors.danger : colors.hairline,
        }}
      >
        <TextInput
          ref={(input) => {
            form.register(field, input);
          }}
          accessibilityLabel={label}
          value={value}
          editable={!form.busy}
          onChangeText={(text) => {
            change(text);
            form.setIssues((old) => ({
              ...old,
              [field]: undefined,
              ...(field === "password" ? { confirmation: undefined } : {}),
            }));
          }}
          onSubmitEditing={() =>
            next ? form.fields.current[next]?.focus() : submit?.()
          }
          returnKeyType={next ? "next" : "done"}
          autoCorrect={false}
          autoCapitalize="none"
          importantForAutofill="yes"
          autoComplete={
            secret ? (creating ? "new-password" : "current-password") : "email"
          }
          textContentType={
            secret ? (creating ? "newPassword" : "password") : "emailAddress"
          }
          keyboardType={secret ? "default" : "email-address"}
          secureTextEntry={secret && !visible}
          placeholder={
            secret
              ? creating
                ? "At least 8 characters"
                : "Your password"
              : "you@example.com"
          }
          placeholderTextColor={colors.placeholder}
          style={{
            flex: 1,
            minWidth: 0,
            fontFamily: fonts.body,
            fontSize: 16,
            color: ink,
            padding: 12,
            minHeight: 52,
          }}
        />
        {secret && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              (visible ? "Hide " : "Show ") + label.toLowerCase()
            }
            onPress={() => show(!visible)}
            style={{
              width: 48,
              height: 48,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather name={visible ? "eye-off" : "eye"} color={ink} size={21} />
          </Pressable>
        )}
      </View>
      {!!error && (
        <View accessibilityLiveRegion="polite">
          <Copy color={colors.danger}>{error}</Copy>
        </View>
      )}
    </View>
  );
}

export function AuthProgress() {
  return (
    <View
      style={{
        backgroundColor: ink,
        padding: 12,
        borderRadius: 8,
        flexDirection: "row",
        justifyContent: "center",
        gap: 12,
      }}
    >
      <ActivityIndicator color={lime} />
      <Copy color={paper}>Please wait…</Copy>
    </View>
  );
}
