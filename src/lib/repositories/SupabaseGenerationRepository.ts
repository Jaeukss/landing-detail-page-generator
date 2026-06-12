import type {
  GenerationRecord,
  GenerationRepository,
  SaveGenerationInput,
} from "./GenerationRepository";

export class SupabaseGenerationRepository implements GenerationRepository {
  async save(_input: SaveGenerationInput): Promise<GenerationRecord> {
    return this.notImplemented();
  }

  async findById(_id: string): Promise<GenerationRecord | null> {
    return this.notImplemented();
  }

  async listRecent(_limit?: number): Promise<GenerationRecord[]> {
    return this.notImplemented();
  }

  private notImplemented(): never {
    throw new Error("SupabaseGenerationRepository is not implemented yet.");
  }
}
