import { useState, useRef } from "react";
import { Image, Alert } from "react-native";
import * as Picker from "expo-image-picker";
import {
  Page,
  Label,
  Title,
  Action,
  BackLink,
  Copy,
  ink,
  useHardwareBack,
} from "../ui";
import { Choices, Field } from "../finance/components";
import { useFinance } from "../finance/context";
import { options, decimal } from "../finance/ledger";
import { photo, product, Form, Want, urgency } from "./model";
import { Five, Rating, useWrite } from "./shared";
export async function pickPhoto(attach: (s: string) => void) {
  try {
    const r = await Picker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.45,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (r.canceled) return;
    const data = r.assets[0]?.base64;
    if (!data || data.length > 1200000)
      return Alert.alert(
        "Choose a smaller image",
        "Try cropping the photo or choosing a smaller screenshot.",
      );
    attach(data);
  } catch {
    Alert.alert(
      "Photo unavailable",
      "Check photo access or continue without a picture.",
    );
  }
}
export function Picture({ data }: { data: string }) {
  return data ? (
    <Image
      accessibilityLabel="Product photo"
      source={{ uri: "data:image/jpeg;base64," + data }}
      resizeMode="contain"
      style={{ width: "100%", aspectRatio: 1, maxHeight: 260, borderRadius: 8 }}
    />
  ) : null;
}
export function Editor({
  item,
  close,
  saved,
}: {
  item?: Want;
  close: () => void;
  saved: (id: number) => void;
}) {
  const { db } = useFinance(),
    write = useWrite();
  const lock = useRef(false);
  const [d, set] = useState<Form>(() =>
    item
      ? { ...item, price: decimal(item.price) }
      : {
          name: "",
          price: "",
          urgency: "Can wait",
          urge: null,
          reason: "",
          link: "",
          motivation: "",
          category: "",
        },
  );
  const [image, attach] = useState(() => (item ? photo(db, item.id) : ""));
  const [initial, answer] = useState<string[] | null>(null);
  const change = (k: keyof Form) => (v: string) =>
    set((old) => ({ ...old, [k]: v }));
  const pristine = useRef(JSON.stringify(d) + image);
  function cancel() {
    if (item || JSON.stringify(d) + image === pristine.current) return close();
    Alert.alert("Discard this want?", "What you typed will not be saved.", [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: close },
    ]);
  }
  useHardwareBack(() => {
    cancel();
    return true;
  });
  function submit() {
    if (lock.current) return;
    lock.current = true;
    if (!write(() => saved(product(db, d, item?.id, image, initial ?? []))))
      lock.current = false;
  }
  return (
    <Page full>
      <BackLink title="Cancel" onPress={cancel} />
      <Title>{item ? "EDIT WANT." : "PAUSE IT."}</Title>
      <Field label="PRODUCT NAME" value={d.name} change={change("name")} />
      <Field label="PRICE (₹)" money value={d.price} change={change("price")} />
      <Choices
        label="CATEGORY"
        items={options(db, "categories")}
        value={d.category}
        change={change("category")}
      />
      <Picture data={image} />
      <Action
        plain
        icon="image"
        title={image ? "Replace photo" : "Choose photo · optional"}
        onPress={() => pickPhoto(attach)}
      />
      {!!image && (
        <Action
          plain
          icon="x"
          title="Remove photo"
          onPress={() => attach("")}
        />
      )}
      <Choices
        label="WHAT SPARKED THE WANT?"
        items={options(db, "motivations")}
        value={d.motivation}
        change={change("motivation")}
      />
      <Field
        label="WHY DO YOU WANT IT?"
        value={d.reason}
        max={500}
        change={change("reason")}
      />
      <Field
        label="PRODUCT LINK · OPTIONAL"
        value={d.link}
        max={500}
        hint="https://"
        change={change("link")}
      />
      <Choices
        label="URGENCY"
        items={urgency}
        value={d.urgency}
        change={change("urgency")}
      />
      <Copy>
        {d.urgency === "Can wait"
          ? "A new want starts a 21-day pause. Editing keeps the original start."
          : "Essential and urgent items skip the wait and go to Archive. This creates no expense or avoided spending."}
      </Copy>
      <Rating
        label="INITIAL URGE"
        value={d.urge}
        change={(urge) => set({ ...d, urge })}
      />
      {!item && (
        <>
          <Action
            plain
            title={
              initial ? "Skip initial reflection" : "Reflect before starting"
            }
            onPress={() => answer(initial ? null : ["", "", "", "", ""])}
          />
          {initial && <Five values={initial} change={answer} />}
        </>
      )}
      <Label color={ink}>PAUSE. QUESTION. CHOOSE.</Label>
      <Action
        icon="check"
        title={
          d.urgency !== "Can wait"
            ? "Save as exempt"
            : item
              ? "Save changes"
              : "Start 21-day pause"
        }
        onPress={submit}
      />
    </Page>
  );
}
