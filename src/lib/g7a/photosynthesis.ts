import { int, rng } from "../rng";
import { obj, quiz, type LessonSpec } from "../spec";

export const LEAF_SIDES = ["left", "right"] as const;
export type LeafSide = (typeof LEAF_SIDES)[number];
export const LEAF_LABELS: Record<LeafSide, string> = { left: "左半边", right: "右半边" };

export function litSide(covered: LeafSide): LeafSide {
  return covered === "left" ? "right" : "left";
}

export interface BubbleConditions { light: boolean; carbon: "high" | "low" }
export interface BubbleTrial extends BubbleConditions { bubbles: number }
export const BUBBLE_CONTROL: BubbleConditions = { light: true, carbon: "high" };

/** 气泡数是简化的相对读数，只用于比较同一轮的条件。 */
export function bubbleCount(seed: number, { light, carbon }: BubbleConditions) {
  if (!light) return 0;
  const reference = int(rng(seed + 41), 8, 11);
  return carbon === "high" ? reference : Math.floor(reference / 3);
}

export const PHOTOSYNTHESIS_LESSON: LessonSpec = {
  tasks: 2,
  conclusion: ["光", "淀粉", "叶绿体", "二氧化碳和水", "氧气"],
  quiz: quiz(
    ["用同一片叶的见光部分和遮光部分作对照，主要比较哪个条件？", ["光照", "叶片种类", "碘液用量"], "光照"],
    ["同一片叶滴加碘液后，只有见光部分变蓝黑色。这说明该部分检测到了什么？", ["淀粉", "氧气", "水"], "淀粉"],
    ["要探究二氧化碳对产氧的影响，两组水草应保持哪个条件相同？", ["光照", "二氧化碳供应", "气泡数"], "光照"],
  ),
  check(seed, data) {
    const leaf = obj(data.leaf);
    if ((leaf.covered !== "left" && leaf.covered !== "right") || leaf.blue !== litSide(leaf.covered)) {
      return "叶片观察记录不正确，变蓝黑的是见光的一侧";
    }
    const comparisons = obj(data.comparisons);
    const light = obj(comparisons.light);
    const carbon = obj(comparisons.carbon);
    if (light.light !== false || light.carbon !== "high" || light.bubbles !== bubbleCount(seed, { light: false, carbon: "high" })) {
      return "缺少有效的光照对照，应保持二氧化碳供应相同";
    }
    if (carbon.light !== true || carbon.carbon !== "low" || carbon.bubbles !== bubbleCount(seed, { light: true, carbon: "low" })) {
      return "缺少有效的二氧化碳对照，应保持光照相同";
    }
    return null;
  },
};
