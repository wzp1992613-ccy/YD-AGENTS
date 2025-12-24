export default function Header() {
  return (
    <div className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl bg-black text-white grid place-items-center font-semibold">
            公
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">申论材料拆解 · 展示版</div>
            <div className="text-xs text-zinc-500">SPA → GraphQL → Workers → OpenAI</div>
          </div>
        </div>
        <div className="text-xs text-zinc-500">
          输出为“可采分点”结构（问题 / 原因 / 对策 / 主体 / 金句）
        </div>
      </div>
    </div>
  );
}