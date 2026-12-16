import { useState } from "react";
import { Alert, Share } from "react-native";
import {
  Page,
  Title,
  Label,
  Copy,
  Panel,
  Action,
  Row,
  Empty,
  Bar,
  ink,
  lime,
} from "../ui";
import { colors } from "../theme";
import { Back, Choices, Field } from "../finance/components";
import { useFinance } from "../finance/context";
import {
  catalogue,
  join,
  progress,
  pauseHistory,
  Run,
  Step,
} from "../personal/model";
import { openWant, stamp, useNow, useWrite } from "../pause/shared";
import { cart, clock, dayMs } from "../pause/model";
import { completion } from "../personal/notifications";
function share(title: string) {
  Share.share({
    message:
      "I completed " +
      title +
      " with UNHAUL. Pause. Question. Choose. #MyUnhaul",
  }).catch(() => Alert.alert("Sharing unavailable"));
}
function Challenge({ run }: { run: Run }) {
  const { db, today } = useFinance(),
    write = useWrite();
  const [note, set] = useState("");
  const spec = catalogue.find((c) => c.title === run.title)!;
  const rows = db.getAllSync<Step>(
    "SELECT * FROM checkins WHERE challenge=? ORDER BY step",
    run.id,
  );
  const n = rows.length;
  const waiting = spec.steps.length === 7 && rows[n - 1]?.day >= today;
  return (
    <Panel>
      <Label color={ink}>
        {run.title.toUpperCase()} / {n} OF {spec.steps.length}
      </Label>
      <Copy>{spec.description}</Copy>
      <Copy size={13} color={colors.muted}>
        Started {stamp(run.started)}
      </Copy>
      {rows.map((r) => (
        <Copy key={r.step} size={14}>
          Done {r.day} · {spec.steps[r.step - 1]}
          {r.note ? " — " + r.note : ""}
        </Copy>
      ))}
      {run.ended ? (
        <>
          <Copy bold>
            {run.finished ? "Completed" : "Ended"} {stamp(run.ended)}
          </Copy>
          {!!run.finished && (
            <Action
              title="Share achievement"
              icon="share-2"
              onPress={() => share(run.title)}
            />
          )}
        </>
      ) : (
        <>
          <Bar ratio={n / spec.steps.length} />
          {waiting ? (
            <Copy bold>Next check-in opens tomorrow.</Copy>
          ) : (
            <>
              <Copy bold>{spec.steps[n]}</Copy>
              <Field
                label="PRIVATE NOTE · OPTIONAL"
                value={note}
                change={set}
                max={500}
              />
              <Action
                title="Complete milestone"
                icon="check"
                onPress={() => {
                  if (
                    write(() => {
                      if (progress(db, run.id, n + 1, note)) {
                        Alert.alert(
                          "Challenge complete",
                          "Your milestones are in History.",
                        );
                        void completion(db);
                      }
                    })
                  )
                    set("");
                }}
              />
            </>
          )}
          <Action
            plain
            icon="x-circle"
            title="End early"
            onPress={() =>
              Alert.alert(
                "End this challenge?",
                "Your existing milestones stay in History.",
                [
                  { text: "Keep going", style: "cancel" },
                  {
                    text: "End",
                    onPress: () =>
                      write(() =>
                        db.runSync(
                          "UPDATE challenges SET ended=? WHERE id=? AND ended IS NULL",
                          Date.now(),
                          run.id,
                        ),
                      ),
                  },
                ],
              )
            }
          />
        </>
      )}
    </Panel>
  );
}
export default function Challenges() {
  const { db } = useFinance(),
    write = useWrite(),
    now = useNow();
  const [tab, choose] = useState("Active");
  const runs = db.getAllSync<Run>("SELECT * FROM challenges ORDER BY id DESC");
  const active = runs.filter((r) => !r.ended),
    history = runs.filter((r) => r.ended);
  const pauses = cart(db).active,
    complete = pauseHistory(db, now);
  return (
    <Page full>
      <Back />
      <Title>BREAK THE CYCLE.</Title>
      <Copy>
        Individual challenges, saved offline. Sharing is optional and includes
        only the challenge title and campaign message.
      </Copy>
      <Choices
        label="YOUR CHALLENGES"
        items={["Explore", "Active", "History"]}
        value={tab}
        change={choose}
      />
      {tab === "Explore" ? (
        <>
          <Panel backgroundColor={lime}>
            <Label color={ink}>21-DAY PAUSE</Label>
            <Copy>
              Choose a want, reflect at seven milestones and decide after 21
              days. Essential needs can go ahead.
            </Copy>
            <Action plain title="Pause a want" onPress={() => openWant()} />
          </Panel>
          {catalogue.map((c) => (
            <Panel key={c.title}>
              <Copy bold>{c.title}</Copy>
              <Copy>{c.description}</Copy>
              <Label color={colors.muted}>
                {c.steps.length === 7
                  ? "ONE CHECK-IN PER DAY · MISSED DAYS ARE OK"
                  : "THREE PRIVATE MILESTONES"}
              </Label>
              {active.some((r) => r.title === c.title) ? (
                <Action
                  plain
                  title="View active challenge"
                  onPress={() => choose("Active")}
                />
              ) : (
                <Action
                  title="Join privately"
                  icon="plus"
                  onPress={() => {
                    if (write(() => join(db, c.title))) choose("Active");
                  }}
                />
              )}
            </Panel>
          ))}
        </>
      ) : tab === "Active" ? (
        <>
          {!pauses.length && !active.length && (
            <Empty
              title="Your next choice"
              detail="Pick one small change you would like to try."
            />
          )}
          <Action title="Browse challenges" onPress={() => choose("Explore")} />
          {pauses.map((w) => (
            <Action
              plain
              key={w.id}
              title={w.name + " · Day " + clock(w.start!, now).day + " / 21"}
              onPress={() => openWant(w.id)}
            />
          ))}
          {active.map((r) => (
            <Challenge key={r.id} run={r} />
          ))}
        </>
      ) : (
        <>
          {!complete.length && !history.length && (
            <Empty
              title="No history yet"
              detail="Completed waits and past personal challenges appear here."
            />
          )}
          {complete.map((r) => (
            <Panel key={r.want + "-" + r.round}>
              <Row>
                <Label>21-Day Pause · Round {r.round}</Label>
                <Copy>{stamp(r.start + 21 * dayMs)}</Copy>
              </Row>
              <Action
                plain
                title="View check-ins"
                onPress={() => openWant(r.want)}
              />
              <Action
                title="Share achievement"
                icon="share-2"
                onPress={() => share("21-Day Pause")}
              />
            </Panel>
          ))}
          {history.map((r) => (
            <Challenge key={r.id} run={r} />
          ))}
        </>
      )}
    </Page>
  );
}
