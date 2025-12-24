import { createYoga, createSchema } from "graphql-yoga";
import { runMaterialDissectWorkflow } from "./mastra/workflow";
import type { Analysis } from "./mastra/types";

export interface Env {
  OPENAI_API_KEY: string;
  CORS_ORIGIN: string;
}

const typeDefs = /* GraphQL */ `
  type Quote { text: String!, tag: String! }

  type AnalysisResult {
    summary: String!
    coreIssues: [String!]!
    causes: [String!]!
    measures: [String!]!
    stakeholders: [String!]!
    quotes: [Quote!]!
    outline: [String!]!
    riskNotes: [String!]!
  }

  type Query {
    analyzeMaterial(material: String!, locale: String): AnalysisResult!
  }
`;

function corsHeaders(origin: string) {
  return {
    "access-control-allow-origin": origin || "*",
    "access-control-allow-methods": "POST,OPTIONS",
    "access-control-allow-headers": "content-type,authorization",
    "access-control-max-age": "86400"
  };
}

const schema = createSchema({
  typeDefs,
  resolvers: {
    Query: {
      analyzeMaterial: async (_: unknown, args: { material: string; locale?: string }, ctx: { env: Env }) => {
        const out: Analysis = await runMaterialDissectWorkflow({
          apiKey: ctx.env.OPENAI_API_KEY,
          material: args.material,
          locale: args.locale
        });
        return out;
      }
    }
  }
});

const yoga = createYoga<{ env: Env }>({
  schema,
  graphqlEndpoint: "/graphql",
  fetchAPI: { Response, Request, Headers }
});

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders(env.CORS_ORIGIN) });
    }
    const res = await yoga.fetch(request, { env, ctx });
    const h = new Headers(res.headers);
    const cors = corsHeaders(env.CORS_ORIGIN);
    Object.entries(cors).forEach(([k, v]) => h.set(k, v));
    return new Response(res.body, { status: res.status, headers: h });
  }
};