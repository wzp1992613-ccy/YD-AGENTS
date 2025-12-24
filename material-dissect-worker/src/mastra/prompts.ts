export function systemStyle(locale?: string) {
  if (locale === "zh-exam") {
    return "你是公考申论阅卷与材料分析老师。输出要符合申论采分点口径：短句、动作词、可直接抄进答案。";
  }
  return "你是中文材料分析助手，输出结构化要点，清晰、准确。";
}

export function chunkExtractPrompt(chunk: string) {
  return `
只输出 JSON（不要 markdown/解释）：
{
  "issues": ["问题...(1-3)"],
  "causes": ["原因...(1-4)"],
  "measures": ["对策...(1-4)"],
  "stakeholders": ["主体...(1-4)"],
  "quotes": [{"text":"可引用原话/金句","tag":"问题/原因/对策/成效"}...(0-2)]
}

材料片段：
${chunk}
`.trim();
}

export function finalMergePrompt(all: string) {
  return `
只输出 JSON（不要 markdown/解释），字段必须齐全：
{
  "summary": "一句话总括（阅卷式概括）",
  "coreIssues": ["核心问题(3-6)"],
  "causes": ["原因(4-8)"],
  "measures": ["对策(6-10)，尽量可落地、动作词开头"],
  "stakeholders": ["涉及主体(4-10)"],
  "quotes": [{"text":"金句/原话","tag":"标签"}...(3-6)],
  "outline": ["答案提纲(6-10)"],
  "riskNotes": ["扣分点/风险提示(3-6)"]
}

下面是多个片段的抽取结果（JSON 列表/拼接文本），请去重、合并、提炼：
${all}
`.trim();
}