/**
 * -------------------------------------------------------
 * File: audit-log.plugin.ts
 *
 * Purpose:
 * Mongoose plugin for recording document level changes.
 *
 * Responsibilities:
 * - Inject an auditLog array field into target schemas
 * - Provide a logChange instance method to append records
 * -------------------------------------------------------
 */
import { Schema } from "mongoose";

/**
 * auditLogPlugin — tracks document changes by storing a list of
 * change records with actor id and timestamp.
 */
export function auditLogPlugin(schema: Schema) {
  schema.add({
    auditLog: [
      {
        action: { type: String },
        actorId: { type: String },
        changes: { type: Schema.Types.Mixed },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  });

  schema.methods.logChange = function (action: string, actorId: string, changes: Record<string, unknown>) {
    this.auditLog.push({ action, actorId, changes });
  };
}
