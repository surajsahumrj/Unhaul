import { useRef, useState } from "react";
import { Alert, Platform, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as FS from "expo-file-system/legacy";
import {
  Copy,
  Row,
  Wordmark,
  colors,
  Label,
  Action,
  ink,
  lime,
  paper,
} from "../ui";
import { inr } from "../finance/ledger";
import { Slip, total, output, writePNG } from "./receipt";
function Perforation() {
  return (
    <View
      style={{
        borderTopWidth: 1,
        borderColor: ink,
        borderStyle: "dashed",
        marginVertical: 6,
      }}
    />
  );
}
export function Ticket({ slip }: { slip: Slip }) {
  const ref = useRef<React.ComponentRef<typeof View>>(null),
    [working, set] = useState(false);
  const [logo, setLogo] = useState<"loading" | "ready" | "error">("loading");
  const sum = total(slip);
  async function deliver(mode: "save" | "share") {
    if (working || logo !== "ready") return;
    set(true);
    try {
      const result = await output(mode, {
        capture: async () => {
          if (!ref.current) throw Error();
          return captureRef(ref.current, { format: "png", result: "tmpfile" });
        },
        available: Sharing.isAvailableAsync,
        share: (uri) =>
          Sharing.shareAsync(uri, {
            mimeType: "image/png",
            UTI: "public.png",
            dialogTitle: "Share this UNHAUL receipt",
          }),
        save: async (uri) => {
          const saf = FS.StorageAccessFramework;
          const access = await saf.requestDirectoryPermissionsAsync();
          if (!access.granted) return false;
          await writePNG(uri, {
            read: (path) =>
              FS.readAsStringAsync(path, { encoding: FS.EncodingType.Base64 }),
            create: (name, mime) =>
              saf.createFileAsync(access.directoryUri, name, mime),
            write: (path, data) =>
              FS.writeAsStringAsync(path, data, {
                encoding: FS.EncodingType.Base64,
              }),
          });
          return true;
        },
      });
      if (result === "saved")
        Alert.alert("PNG saved", "Check your selected folder.");
    } catch {
      Alert.alert(
        "Image unavailable",
        "Check available space and folder access. For long receipts, try selecting fewer items.",
      );
    } finally {
      set(false);
    }
  }
  return (
    <>
      <View
        ref={ref}
        collapsable={false}
        style={{ backgroundColor: paper, borderWidth: 2, borderColor: ink }}
      >
        <View
          style={{
            padding: 22,
            alignItems: "center",
            backgroundColor: colors.surface,
          }}
        >
          <Wordmark
            width={228}
            onLoad={() => setLogo("ready")}
            onError={() => setLogo("error")}
          />
        </View>
        <View style={{ padding: 16, backgroundColor: ink }}>
          <Label color={paper}>THE RECEIPT OF NOT BUYING</Label>
        </View>
        <View style={{ padding: 16, gap: 10 }}>
          {!!slip.date && <Label>ISSUED / {slip.date}</Label>}
          <Perforation />
          {slip.lines.map((l, i) => (
            <Row key={i}>
              <View style={{ flex: 1, minWidth: 100 }}>
                <Copy>{l.name}</Copy>
              </View>
              {l.price !== null && <Copy bold>{inr(l.price)}</Copy>}
            </Row>
          ))}
          <Perforation />
          <Row>
            <Label>PURCHASES RECONSIDERED</Label>
            <Copy bold>{slip.lines.length}</Copy>
          </Row>
          {sum !== null && (
            <View style={{ backgroundColor: lime, padding: 12, gap: 4 }}>
              <Label>ESTIMATED SPENDING AVOIDED</Label>
              <Copy display size={32}>
                {inr(sum)}
              </Copy>
            </View>
          )}
          <Copy display size={24}>
            {"I DIDN'T BUY THE HYPE."}
          </Copy>
          <Label>PAUSE. QUESTION. CHOOSE.</Label>
          <View style={{ flexDirection: "row", height: 23, gap: 3 }}>
            {Array.from({ length: 46 }, (_, i) => (
              <View
                key={i}
                style={{ flex: 1 + ((i * 7) % 5), backgroundColor: ink }}
              />
            ))}
          </View>
          <Copy bold>#MyUnhaul</Copy>
        </View>
      </View>
      {logo !== "ready" ? (
        <Copy>
          {logo === "error"
            ? "Logo unavailable. Reopen this receipt to retry."
            : "Loading receipt…"}
        </Copy>
      ) : working ? (
        <Copy>Preparing image…</Copy>
      ) : (
        <>
          {Platform.OS === "android" && (
            <Action
              plain
              icon="download"
              title="Export PNG to folder"
              onPress={() => deliver("save")}
            />
          )}
          <Action
            icon="share-2"
            title={
              Platform.OS === "android" ? "Share this PNG" : "Share or save PNG"
            }
            onPress={() => deliver("share")}
          />
        </>
      )}
    </>
  );
}
