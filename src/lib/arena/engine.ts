/** 竞技场房间引擎：每个房间按种子出题、判定，并有自己的版本号；所有房间共用 play.ts 的计分和重放规则。 */
export interface ArenaStage { from: number; points: number; targetMs: number; label: string; types?: readonly string[] }
export interface ArenaQuestion { index: number; stage: number; points: number; targetMs: number }
export interface RoomEngine<Q extends ArenaQuestion = ArenaQuestion, I = unknown> {
  id: string;
  /** 改出题或判定须升级，最佳成绩按房间版本保存 */
  version: string;
  round: number;
  stages: readonly ArenaStage[];
  question(seed: number, index: number): Q;
  check(q: Q, input: I): boolean;
  allowsRetry(q: Q): boolean;
  /** 重放前校验提交格式 */
  validInput(input: unknown): input is I;
}
