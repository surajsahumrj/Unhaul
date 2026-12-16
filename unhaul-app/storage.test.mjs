import test from "node:test";
import assert from "node:assert/strict";
import { preferences } from "./storage.ts";
function memory() {
  const map = new Map();
  return {
    getItem: async (k) => map.get(k) ?? null,
    setItem: async (k, v) => {
      map.set(k, v);
    },
  };
}
test("first launch", async () =>
  assert.deepEqual(await preferences(memory()).read(), {
    complete: false,
    name: "",
    reminder: true,
  }));
for (const name of ["", "शालू"]) {
  test("reopen after completing setup as " + (name || "guest"), async () => {
    const disk = memory();
    const p = { name, complete: true, reminder: false };
    await preferences(disk).write(p);
    assert.deepEqual(await preferences(disk).read(), p);
  });
}
test("reject invalid state", async () => {
  await assert.rejects(preferences({ getItem: async () => "{}" }).read());
});
test("report failed write", async () => {
  await assert.rejects(
    preferences({
      setItem: async () => {
        throw Error("full");
      },
    }).write({}),
    /full/,
  );
});
