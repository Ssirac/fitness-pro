import { describe, expect, it } from "vitest";
import { reducer } from "../store";
import { DEFAULT, normalize, tidy } from "../lib/state";
import type { AppState, PlanItem } from "../types";

const it_ = (uid: string, ss?: string): PlanItem => ({ uid, exId: "bench", sets: 3, reps: "10", section: "main", ...(ss ? { ss } : {}) });
const base = (items: PlanItem[]): AppState => ({ ...structuredClone(DEFAULT), custom: { extra: items } });
const tags = (s: AppState) => s.custom.extra.map(i => i.ss ?? "-");

describe("superset linking", () => {
  it("links with next, then unlinks", () => {
    let s = reducer(base([it_("a"), it_("b"), it_("c")]), { t: "linkNext", dayId: "extra", uid: "a" });
    expect(tags(s)[0]).toBe(tags(s)[1]); expect(tags(s)[2]).toBe("-");
    s = reducer(s, { t: "linkNext", dayId: "extra", uid: "a" });
    expect(tags(s)).toEqual(["-", "-", "-"]);
  });
  it("extends a group to a third member", () => {
    let s = reducer(base([it_("a"), it_("b"), it_("c")]), { t: "linkNext", dayId: "extra", uid: "a" });
    s = reducer(s, { t: "linkNext", dayId: "extra", uid: "b" });
    expect(new Set(tags(s)).size).toBe(1);
  });
  it("unlinking in the middle splits the group", () => {
    const s = reducer(base([it_("a", "x"), it_("b", "x"), it_("c", "x"), it_("d", "x")]), { t: "linkNext", dayId: "extra", uid: "b" });
    const t = tags(s);
    expect(t[0]).toBe(t[1]); expect(t[2]).toBe(t[3]); expect(t[1]).not.toBe(t[2]);
  });
  it("removing a member dissolves a pair", () => {
    const s = reducer(base([it_("a", "x"), it_("b", "x")]), { t: "removeItem", dayId: "extra", uid: "b" });
    expect(tags(s)).toEqual(["-"]);
  });
  it("tidy drops singleton tags", () => { expect(tidy([it_("a", "x")])[0].ss).toBeUndefined(); });
});

describe("templates", () => {
  it("saves, restores through normalize, deletes", () => {
    const tpl = { id: "t1", name: "Qol günü", items: [it_("a", "x"), it_("b", "x")] };
    let s = reducer(structuredClone(DEFAULT), { t: "saveTemplate", tpl });
    expect(normalize(JSON.parse(JSON.stringify(s))).templates.t1.items).toHaveLength(2);
    s = reducer(s, { t: "deleteTemplate", id: "t1" });
    expect(s.templates).toEqual({});
  });
  it("ignores malformed templates", () => {
    expect(normalize({ templates: { a: { name: 5, items: [] }, b: { name: "x", items: [] } } }).templates).toEqual({});
  });
});

import { toggleLink } from "../lib/state";
describe("main-program superset overlay", () => {
  const mk = (j: number) => "t" + j;
  it("links, extends and unlinks", () => {
    let t = toggleLink([undefined, undefined, undefined], 0, mk);
    expect(t[0]).toBe(t[1]); expect(t[2]).toBeUndefined();
    t = toggleLink(t, 1, mk); expect(new Set(t).size).toBe(1);
    t = toggleLink(t, 1, mk); expect(t[0]).toBe(t[1]); expect(t[2]).toBeUndefined();
  });
  it("last item cannot link; singleton dissolves", () => {
    expect(toggleLink([undefined, undefined], 1, mk)).toEqual([undefined, undefined]);
    expect(toggleLink(["a", "a"], 0, mk)).toEqual([undefined, undefined]);
  });
  it("reducer stores overlay without touching custom", () => {
    const s = reducer(structuredClone(DEFAULT), { t: "linkMain", dayId: "mon", index: 2, count: 9 });
    expect(Object.keys(s.mainSS.mon)).toEqual(["2", "3"]);
    expect(s.custom).toEqual({});
    expect(reducer(s, { t: "linkMain", dayId: "mon", index: 2, count: 9 }).mainSS).toEqual({});
  });
});
