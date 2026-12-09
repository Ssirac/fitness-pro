import { expect, it } from "vitest";
import { fmtDate, fmtMonth } from "../lib/date";

it("formats Azerbaijani dates without relying on the browser locale", () => {
  expect(fmtDate(new Date(2026, 11, 10), true)).toBe("C.a., 10 dekabr 2026");
  expect(fmtMonth(new Date(2026, 6, 1))).toBe("İyul 2026");
});
