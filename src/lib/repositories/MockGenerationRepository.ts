import { createGenerationId } from "../logs/generationLogger";
import type {
  GenerationRecord,
  GenerationRepository,
  SaveGenerationInput,
} from "./GenerationRepository";

const records = new Map<string, GenerationRecord>();

export class MockGenerationRepository implements GenerationRepository {
  async save(input: SaveGenerationInput): Promise<GenerationRecord> {
    const now = new Date().toISOString();
    const existing = input.id ? records.get(input.id) : undefined;
    const record: GenerationRecord = {
      id: input.id ?? createGenerationId(),
      pageType: input.pageType,
      provider: input.provider,
      model: input.model,
      promptVersion: input.promptVersion,
      inputSnapshot: input.inputSnapshot,
      imageAnalysis: input.imageAnalysis,
      outputJson: input.outputJson,
      landing: input.landing,
      detail: input.detail,
      validationErrors: input.validationErrors ?? [],
      warnings: input.warnings ?? [],
      tokenUsage: input.tokenUsage,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    records.set(record.id, record);
    return record;
  }

  async findById(id: string): Promise<GenerationRecord | null> {
    return records.get(id) ?? null;
  }

  async listRecent(limit = 20): Promise<GenerationRecord[]> {
    return Array.from(records.values())
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .slice(0, limit);
  }
}
