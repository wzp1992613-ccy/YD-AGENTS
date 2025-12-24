export type Quote = { text: string; tag: string };

export type Analysis = {
  summary: string;
  coreIssues: string[];
  causes: string[];
  measures: string[];
  stakeholders: string[];
  quotes: Quote[];
  outline: string[];
  riskNotes: string[];
};