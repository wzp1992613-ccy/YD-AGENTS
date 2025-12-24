type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };

export async function gql<T>(
  endpoint: string,
  query: string,
  variables?: Record<string, any>
): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables })
  });

  if (!res.ok) throw new Error(`Network error: ${res.status}`);
  const json = (await res.json()) as GraphQLResponse<T>;

  if (json.errors?.length) throw new Error(json.errors.map(e => e.message).join("\n"));
  if (!json.data) throw new Error("Empty response");
  return json.data;
}

export const ANALYZE_MATERIAL = `
  query Analyze($material: String!, $locale: String) {
    analyzeMaterial(material: $material, locale: $locale) {
      summary
      coreIssues
      causes
      measures
      stakeholders
      quotes {
        text
        tag
      }
      outline
      riskNotes
    }
  }
`;