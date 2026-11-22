// apps/web/types/database.types.ts
// PLACEHOLDER. Este archivo será reemplazado por el output de:
//
//   supabase gen types typescript --local > apps/web/types/database.generated.ts
//
// (o `--project-id <ref>` contra un proyecto en la nube).
//
// Renombrar luego a `database.types.ts` para que `lib/supabase/*` lo consuma
// automáticamente vía la import type Database.
//
// Mantener la estructura mínima para que el resto del scaffold compile
// sin tipos generados.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: Record<
      string,
      {
        Row: Record<string, unknown>;
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
        Relationships: unknown[];
      }
    >;
    Views: Record<
      string,
      {
        Row: Record<string, unknown>;
        Relationships: unknown[];
      }
    >;
    Functions: Record<string, { Args: Record<string, unknown>; Returns: unknown }>;
    Enums: Record<string, string>;
    CompositeTypes: Record<string, Record<string, unknown>>;
  };
}