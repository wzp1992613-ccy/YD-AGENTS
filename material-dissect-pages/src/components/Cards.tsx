type Quote = { text: string; tag: string };
type Data = {
  summary: string;
  coreIssues: string[];
  causes: string[];
  measures: string[];
  stakeholders: string[];
  quotes: Quote[];
  outline: string[];
  riskNotes: string[];
};

function Card(props: { title: string; children: any }) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="mb-2 text-sm font-semibold">{props.title}</div>
      <div className="text-sm text-zinc-700">{props.children}</div>
    </div>
  );
}

function Pills(props: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {props.items.map((x, i) => (
        <span
          key={i}
          className="rounded-full border bg-zinc-50 px-3 py-1 text-xs text-zinc-700"
        >
          {x}
        </span>
      ))}
    </div>
  );
}

export function ResultCards({ data }: { data: Data }) {
  return (
    <div className="space-y-3">
      <Card title="一句话总括（阅卷式概括）">
        <div className="leading-relaxed">{data.summary}</div>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Card title="核心问题（可直接写答案）">
          <Pills items={data.coreIssues} />
        </Card>
        <Card title="涉及主体（写对策必备）">
          <Pills items={data.stakeholders} />
        </Card>
      </div>

      <Card title="原因拆解（结构化）">
        <ol className="list-decimal space-y-1 pl-5">
          {data.causes.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ol>
      </Card>

      <Card title="对策清单（按“可落地”口径）">
        <ol className="list-decimal space-y-1 pl-5">
          {data.measures.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ol>
      </Card>

      <Card title="可引用金句 / 材料原话（带标签）">
        <div className="space-y-2">
          {data.quotes.map((q, i) => (
            <div key={i} className="rounded-xl border bg-zinc-50 p-3">
              <div className="text-xs text-zinc-500 mb-1">#{q.tag}</div>
              <div className="text-sm leading-relaxed">{q.text}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="申论答案提纲（直接照着写）">
        <ol className="list-decimal space-y-1 pl-5">
          {data.outline.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ol>
      </Card>

      <Card title="风险提示（常见扣分点）">
        <ul className="list-disc space-y-1 pl-5">
          {data.riskNotes.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}