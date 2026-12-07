import { describe, expect, it } from "vitest";
import { BOOKS, pointKey } from "../../data/catalog";
import { LESSON_PLANS } from "../../data/lessons";
import { LESSONS } from "../lessons";
import { verifyLesson } from "../verify";
import { activityLabels, readings, type Activity } from "./definition";
import { GRADE7_LESSON_CONTENT, isGrade7Lesson } from "./lessons";

function activityEvidence(activity: Activity, seed: number) {
  if (activity.kind === "sort") return Object.fromEntries(activity.items);
  if (activity.kind === "measure") {
    const values = readings(activity, seed);
    return Object.fromEntries(activity.trials.map(([name], i) => [name, values[i]]));
  }
  return activityLabels(activity);
}

describe("七年级课程接入", () => {
  it.each([["bsd-g7a", 18], ["bsd-g7b", 16]] as const)("为 %s 的全部知识点注册互动课", (id, count) => {
    const points = BOOKS.find(book => book.id === id)!.chapters.flatMap(chapter => chapter.points);
    expect(points.filter(point => point.kind === "lesson")).toHaveLength(count);
    for (const point of points) {
      const plan = LESSON_PLANS[pointKey(id, point.id)];
      if (point.kind === "project") {
        expect(plan).toBeUndefined();
      } else {
        expect(plan?.title).toBe(point.title);
        expect(LESSONS[plan.type]).toBeDefined();
      }
    }
  });

  it.each(Object.keys(GRADE7_LESSON_CONTENT))("校验 %s 的具体操作记录和结果解释", type => {
    if (!isGrade7Lesson(type)) throw new Error("未注册的课程");
    const seed = 84103;
    const content = GRADE7_LESSON_CONTENT[type];
    const spec = LESSONS[type];
    const activity = activityEvidence(content.activity, seed);
    const evidence = {
      done: spec.tasks,
      data: { activity, interpretation: content.check[1] },
      conclusion: spec.conclusion,
      quiz: spec.quiz.map(question => question.answer),
      mistakes: 0,
    };
    expect(verifyLesson(type, seed, evidence).stars).toBe(3);
    expect(() => verifyLesson(type, seed, { ...evidence, data: { ...evidence.data, activity: [] } })).toThrow("操作记录");
    expect(() => verifyLesson(type, seed, { ...evidence, data: { ...evidence.data, interpretation: content.check[2] } })).toThrow("解释不正确");
    expect(new Set(activityLabels(content.activity)).size).toBe(activityLabels(content.activity).length);
  });
});
