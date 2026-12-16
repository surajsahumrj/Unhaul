import { Input } from "../ui";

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
    <Input
      label={label}
      value={value}
      change={change}
      secure
      autoCapitalize="none"
      autoComplete="new-password"
      max={128}
      hint="At least 8 characters"
    />
  );
}
