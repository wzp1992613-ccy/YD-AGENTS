import { useMemo, useState } from "react";
import Header from "./components/Header";
import SplitPane from "./components/SplitPane";
import { Skeleton } from "./components/Skeleton";
import { ResultCards } from "./components/Cards";
import { gql, ANALYZE_MATERIAL } from "./lib/graphql";

type AnalyzeData = {
  analyzeMaterial: {
    summary: string;
    coreIssues: string[];
    causes: string[];
    measures: string[];
    stakeholders: string[];
    quotes: { text: string; tag: string }[];
    outline: string[];
    riskNotes: string[];
  };
};

const DEFAULT_MATERIAL = `给你一段演示材料（可替换成真题材料）：
近年来，某地基层治理压力增大：一方面，群众诉求多元化、精细化；另一方面，部分部门存在“重部署轻落实”、信息共享不畅、协同不足等问题。部分窗口服务态度生硬、流程繁琐，群众反映“办事跑多次”。同时，基层队伍专业能力不足，数字化工具使用不熟练，导致效率不高。为此，地方提出要推进“一网通办”、优化流程、压实责任、强化培训，并通过数据共享提升跨部门协同效率。`;

export default function App() {
  const [material, setMaterial] = useState(DEFAULT_MATERIAL);
  const [locale, setLocale] = useState<"zh" | "zh-exam">("zh-exam");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<AnalyzeData["analyzeMaterial"] | null>(null);

  // ✅ 这里填你的 Worker GraphQL URL（建议用 Pages 环境变量注入）
  const endpoint = useMemo(() => {
    return (import.meta as any).env.VITE_GRAPHQL_ENDPOINT || "http://127.0.0.1:8787/graphql";
  }, []);

  async function run() {
    setLoading(true);
    setErr(null);
    setData(null);
    try {
      const res = await gql<AnalyzeData>(endpoint, ANALYZE_MATERIAL, {
        material,
        locale
      });
      setData(res.analyzeMaterial);
    } catch (e: any) {
      setErr(e?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />

      <SplitPane
        left={
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">材料输入</div>
                <div className="text-xs text-zinc-500">粘贴整段材料即可</div>
              </div>

              <select
                className="rounded-xl border bg-white px-3 py-2 text-xs"
                value={locale}
                onChange={(e) => setLocale(e.target.value as any)}
              >
                <option value="zh-exam">公考口径（推荐）</option>
                <option value="zh">通用中文</option>
              </select>
            </div>

            <textarea
              className="h-[420px] w-full resize-none rounded-2xl border bg-white p-3 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-black/10"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="粘贴申论材料…"
            />

            <div className="flex items-center gap-2">
              <button
                onClick={run}
                disabled={loading || material.trim().length < 20}
                className="rounded-2xl bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading ? "拆解中…" : "一键拆解（展示）"}
              </button>
              <button
                onClick={() => {
                  setMaterial(DEFAULT_MATERIAL);
                  setData(null);
                  setErr(null);
                }}
                className="rounded-2xl border bg-white px-4 py-2 text-sm"
              >
                重置示例
              </button>
              <div className="ml-auto text-xs text-zinc-500">
                {endpoint}
              </div>
            </div>

            {err ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {err}
              </div>
            ) : null}
          </div>
        }
        right={
          <div className="space-y-3">
            <div>
              <div className="text-sm font-semibold">拆解结果</div>
              <div className="text-xs text-zinc-500">
                结构化输出：问题 / 原因 / 对策 / 主体 / 金句 / 提纲 / 风险
              </div>
            </div>

            {loading ? <Skeleton /> : null}
            {!loading && data ? <ResultCards data={data as any} /> : null}

            {!loading && !data ? (
              <div className="rounded-2xl border bg-white p-6 text-sm text-zinc-600">
                点击左侧 <span className="font-semibold">一键拆解</span> 开始演示。<br />
                展示定位：让观众一眼看出“材料 → 采分点结构”的转化能力。
              </div>
            ) : null}
          </div>
        }
      />
    </div>
  );
}