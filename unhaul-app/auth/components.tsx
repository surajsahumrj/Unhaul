import { TextInput, View } from "react-native";
import { colors, Label, ink } from "../ui";

export function AccountPasswordInput({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={change}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        secureTextEntry
        maxLength={128}
        placeholder="At least 8 characters"
        placeholderTextColor={colors.textSecondary}
        style={{
          fontFamily: "Body",
          fontSize: 17,
          color: ink,
          padding: 12,
          borderWidth: 1.5,
          borderColor: colors.border,
          borderRadius: 5,
          minHeight: 52,
        }}
      />
    </View>
  );
}
