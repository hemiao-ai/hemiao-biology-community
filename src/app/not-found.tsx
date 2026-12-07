import type { Metadata } from "next";
import Link from "next/link";
import { AppShell, Card } from "@/components/shell/AppShell";

// Next.js 会为 404 自动输出 noindex，这里只设置标题
export const metadata: Metadata = { title: "页面没有找到 · 禾苗生物" };

export default function NotFound() {
  return <AppShell active="" title="页面没有找到">
    <Card title="这个页面不存在">
      <p className="text-sm leading-7 text-muted">地址可能有误，或者页面已经搬家。回到首页继续探究吧。</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/" className="btn">回到首页</Link>
        <Link href="/courses" className="btn btn-secondary">教材课程</Link>
      </div>
    </Card>
  </AppShell>;
}
