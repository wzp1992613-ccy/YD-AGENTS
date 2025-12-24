import { ReactNode } from "react";

export default function SplitPane(props: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-4 md:grid-cols-2">
      <div className="rounded-3xl border bg-white p-4 shadow-sm">{props.left}</div>
      <div className="rounded-3xl border bg-white p-4 shadow-sm">{props.right}</div>
    </div>
  );
}