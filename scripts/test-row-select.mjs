// Selecting several rows of the mail list with Shift / Ctrl (Cmd) + click: the rules of src/rowSelect.ts.
// Run: node --experimental-strip-types scripts/test-row-select.mjs
import assert from "node:assert/strict";
import { anchorFor, selectHow, selectRows } from "../src/rowSelect.ts";

// 1. the modifiers
const ev = (keys) => ({ shiftKey: keys.includes("s"), ctrlKey: keys.includes("c"), metaKey: keys.includes("m"), altKey: keys.includes("a") });
for (const [keys, os, want] of [
  ["", "windows", null], ["s", "windows", "range"], ["c", "windows", "toggle"], ["cs", "windows", "add-range"], ["m", "windows", null], ["sa", "windows", null], ["ca", "windows", null],
  ["c", "linux", "toggle"], ["cs", "linux", "add-range"],
  ["m", "macos", "toggle"], ["ms", "macos", "add-range"], ["s", "macos", "range"], ["c", "macos", null],
]) assert.equal(selectHow(ev(keys), os), want, `${keys || "plain"} on ${os}`);

// 2. the selection
const rows = ["a", "b", "c", "d", "e", "f"].map((x) => ({ rowKey: x, threadId: x }));
const run = (how, id, o = {}) => selectRows(how, id, { rows, checked: new Set(o.checked ?? []), selected: o.selected ?? null, anchor: o.anchor ?? null });
assert.deepEqual(run("range", "d", { anchor: "b" }), { ids: ["b", "c", "d"], anchor: "b" }, "from the anchor down");
assert.deepEqual(run("range", "a", { anchor: "c" }), { ids: ["a", "b", "c"], anchor: "c" }, "from the anchor up");
assert.deepEqual(run("range", "c", { anchor: "b", checked: ["b", "c", "d", "e"] }).ids, ["b", "c"], "a second Shift+click counts from the same anchor and replaces the range");
assert.deepEqual(run("range", "c", { selected: "a" }), { ids: ["a", "b", "c"], anchor: "a" }, "without an anchor: from the open conversation");
assert.deepEqual(run("range", "c", { selected: "a", anchor: "gone" }).ids, ["a", "b", "c"], "an anchor that left the list is not used");
assert.deepEqual(run("range", "c", { selected: "gone" }), { ids: ["c"], anchor: "c" }, "nothing to count from: the row alone");
assert.deepEqual(run("range", "gone", { anchor: "a", checked: ["a"] }).ids, ["a"], "a row that left the list changes nothing");
assert.deepEqual(run("toggle", "d", { selected: "a" }), { ids: ["a", "d"], anchor: "d" }, "the open conversation is part of the selection");
assert.deepEqual(run("toggle", "a", { selected: "a" }).ids, ["a"], "the open conversation alone");
assert.deepEqual(run("toggle", "d", { selected: "gone" }).ids, ["d"], "an open conversation that is not in the list is never added");
assert.deepEqual(run("toggle", "d", { selected: "a", checked: ["b", "d"] }).ids, ["b"], "a second click takes the row out; the open one is not added to a selection that exists");
assert.deepEqual(run("add-range", "f", { anchor: "e", checked: ["a", "e"] }), { ids: ["a", "e", "f"], anchor: "e" }, "a range on top of the selection, each row once");

// 3. a row per message (conversations off): a conversation has several rows, the range counts rows (it used to jump to the conversation's first row)
const flat = [["m1", "a"], ["m2", "b"], ["m3", "a"], ["m4", "c"], ["m5", "b"], ["m6", "d"]].map(([rowKey, threadId]) => ({ rowKey, threadId }));
const runFlat = (how, key, o = {}) => selectRows(how, key, { rows: flat, checked: new Set(o.checked ?? []), selected: o.selected ?? null, anchor: o.anchor ?? null });
assert.deepEqual(runFlat("range", "m4", { anchor: "m3" }), { ids: ["a", "c"], anchor: "m3" }, "from the row that was clicked, not from the first row of its conversation");
assert.deepEqual(runFlat("range", "m5", { anchor: "m6" }).ids, ["b", "d"], "to the row that is clicked, not to the first row of its conversation");
assert.deepEqual(runFlat("toggle", "m5", { checked: ["b", "c"] }), { ids: ["c"], anchor: "m5" });
assert.equal(anchorFor("a", flat, "m3"), "m3", "the clicked row of the open conversation stays the start");
assert.equal(anchorFor("a", flat, "m4"), "m1", "opened by a key or a button: its first row");
assert.equal(anchorFor("gone", flat, "m4"), null);
assert.equal(anchorFor(null, flat, "m4"), null);

console.log("test-row-select: ok");
