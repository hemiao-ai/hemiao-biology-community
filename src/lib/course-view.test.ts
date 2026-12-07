import { describe, expect, it } from "vitest";
import { BOOKS } from "../data/catalog";
import { bookDeveloping } from "./course-view";

describe("研发中的教材", () => {
  it("社区版收录的每册教材都有已开放的知识点", () => {
    expect(bookDeveloping("bsd-g7a")).toBe(false);
    expect(BOOKS.filter(b => bookDeveloping(b.id))).toEqual([]);
  });
  it("未收录的版本没有课程", () => {
    expect(bookDeveloping("pep-g7a")).toBe(true);
  });
  it("前缀必须完整匹配", () => {
    expect(bookDeveloping("bsd-g7")).toBe(true);
  });
});
