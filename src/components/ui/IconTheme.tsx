"use client";
import type { ReactNode } from "react";
import { IconContext } from "./Icon";

/** 生物学科的图标风格：默认 Duotone 双色（主色线条 + 浅色填充） */
const ICON_STYLE = { weight: "duotone" } as const;
export const IconTheme = ({ children }: { children: ReactNode }) => <IconContext.Provider value={ICON_STYLE}>{children}</IconContext.Provider>;
