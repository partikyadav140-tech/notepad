import { query } from "./db";

export async function logAuditEvent(params: {
  actorId?: string | null;
  actorUsername?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await query(
      `INSERT INTO audit_logs (actor_id, actor_username, action, target_type, target_id, metadata)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [
        params.actorId ?? null,
        params.actorUsername ?? null,
        params.action,
        params.targetType ?? null,
        params.targetId ?? null,
        JSON.stringify(params.metadata ?? {}),
      ]
    );
  } catch {
    // Non-fatal logging failure
  }
}
