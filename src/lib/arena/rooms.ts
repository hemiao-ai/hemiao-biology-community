/** 已开放房间的出题引擎。新增房间：实现 RoomEngine，在这里注册，并在 data/arena-rooms.ts 设为 open。 */
import { arenaRoom } from "../../data/arena-rooms";
import type { ArenaQuestion, RoomEngine } from "./engine";
import { FOODWEB_ENGINE } from "./foodweb";
import { GENETICS_ENGINE } from "./genetics";
import { GROUPS_ENGINE } from "./groups";
import { STRUCTURES_ENGINE } from "./structures";

/** 按房间统一调用；提交先经各房间的 validInput 校验，再交给同一房间的 check，所以这里擦除输入类型是安全的 */
export type AnyEngine = RoomEngine<ArenaQuestion, unknown>;
const ENGINES: Record<string, AnyEngine> = {
  structures: STRUCTURES_ENGINE as unknown as AnyEngine,
  groups: GROUPS_ENGINE as unknown as AnyEngine,
  foodweb: FOODWEB_ENGINE as unknown as AnyEngine,
  genetics: GENETICS_ENGINE as unknown as AnyEngine,
};
export const roomEngine = (id: string): AnyEngine | undefined => (arenaRoom(id) ? ENGINES[id] : undefined);
