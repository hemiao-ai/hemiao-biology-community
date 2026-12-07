"use client";
import Link from "next/link";
import { AppShell, Card } from "@/components/shell/AppShell";

/** 页面渲染出错时的兜底：不显示错误详情，给出重试和回首页 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <AppShell active="" title="页面出了点问题">
    <Card title="页面暂时无法显示">
      <p className="text-sm leading-7 text-muted">请重试，或者回到首页继续学习。</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={reset}>重试</button>
        <Link href="/" className="btn btn-secondary">回到首页</Link>
      </div>
    </Card>
  </AppShell>;
}
