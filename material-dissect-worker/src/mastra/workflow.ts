import type { Analysis } from "./types";
import { systemStyle, chunkExtractPrompt, finalMergePrompt } from "./prompts";

/**
 * 简单分段：按空行/长度切片（展示足够用）
 */
function chunkText(input: string, maxLen = 900) {
  const blocks = input
    .split(/\n\s*\n/g)
    .map(s => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buf = "";
  for (const b of blocks) {
    if ((buf + "\n\n" + b).length > maxLen) {
      if (buf.trim()) chunks.push(buf.trim());
      buf = b;
    } else {
      buf = buf ? buf + "\n\n" + b : b;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks.length ? chunks : [input.slice(0, maxLen)];
}

function safeJson<T>(s: string): T | null {
  try {
    return JSON.parse(s) as T;
  } catch {
    const m = s.match(/\{[\s\S]*\}$/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]) as T;
    } catch {
      return null;
    }
  }
}

/**
 * 这里用 OpenAI 直连（Mastra 负责“编排/工作流”），
 * 如果你在 Mastra 里有统一的 model/provider，这块替换成 Mastra 的调用方式即可。
 */
async function callLLM(apiKey: string, input: string, locale?: string) {
  const resp = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-5",
      reasoning: { effort: "low" },
      input: [
        { role: "system", content: systemStyle(locale) },
        { role: "user", content: input }
      ]
    })
  });

  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`OpenAI error ${resp.status}: ${t.slice(0, 600)}`);
  }
  const data = await resp.json() as any;
  // return (data.output_text ?? "").toString();
  
  function extractTextFromResponses(data: any): string {
    if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text;

    // 兜底：从 output[].content[] 里找文本
    const outs = Array.isArray(data?.output) ? data.output : [];
    for (const o of outs) {
      const content = Array.isArray(o?.content) ? o.content : [];
      for (const c of content) {
        // 常见：{ type: "output_text", text: "..." }
        if (typeof c?.text === "string" && c.text.trim()) return c.text;
        // 有些会是 { type: "...", content: [{text:""}] } 之类，再兜一层
        if (Array.isArray(c?.content)) {
          for (const cc of c.content) {
            if (typeof cc?.text === "string" && cc.text.trim()) return cc.text;
          }
        }
      }
    }
    return "";
  }

  const textOut = extractTextFromResponses(data);
  if (!textOut.trim()) throw new Error("OpenAI returned empty output_text/output content");
  return textOut;
}

/**
 * ✅ 这个函数就是“后端 Mastra Agent 的入口”
 * - 输入材料
 * - 输出 Analysis（给前端渲染卡片）
 */
export async function runMaterialDissectWorkflow(params: {
  apiKey: string;
  material: string;
  locale?: string;
}): Promise<Analysis> {
  const { apiKey, material, locale } = params;

  // Step 1: chunk
  const chunks = chunkText(material, 900);

  // Step 2: per-chunk extraction (并发)
  const partials = await Promise.all(
    chunks.map(async (c) => {
      const raw = await callLLM(apiKey, chunkExtractPrompt(c), locale);
      const json = safeJson<any>(raw);
      return json ?? { issues: [], causes: [], measures: [], stakeholders: [], quotes: [] };
    })
  );

  // Step 3: final merge
  const rawFinal = await callLLM(apiKey, finalMergePrompt(JSON.stringify(partials)), locale);
  console.log("RAW FINAL FROM OPENAI >>>", rawFinal);
  const finalJson = safeJson<Analysis>(rawFinal);

  // Fallback（避免前端炸）
  return (
    finalJson ?? {
      summary: "模型输出未能解析为 JSON（请检查 prompts 或输出）",
      coreIssues: [],
      causes: [],
      measures: [],
      stakeholders: [],
      quotes: [],
      outline: [],
      riskNotes: ["建议加强“只输出 JSON”约束", "材料过长时可先摘要再拆解"]
    }
  );
}