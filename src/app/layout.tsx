import type { Metadata } from "next";
import { IconTheme } from "@/components/ui/IconTheme";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-storage";
import "./globals.css";

export const metadata: Metadata = {
  title: "禾苗生物社区版",
  description: "动手探究生物知识，在竞技场练习细胞结构、生物分类、食物网和遗传。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN" data-theme="paper" className="h-full" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} /></head>
    <body className="app-bg min-h-full"><IconTheme>{children}</IconTheme></body>
  </html>;
}
