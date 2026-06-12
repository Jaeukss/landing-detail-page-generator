export type RagContextItem = {
  id: string;
  title: string;
  content: string;
  source: "rag";
};

export async function retrieveRagContext(): Promise<RagContextItem[]> {
  return [];
}
