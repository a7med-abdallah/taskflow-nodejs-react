import mongoose from 'mongoose';

// One document per refresh token.
// - familyId : all tokens from the same login (= one device/browser)
// - active   : rotatedAt = null and revokedAt = null
// - rotated  : replaced by a newer token (kept to detect reuse)
// - revoked  : logout / stolen token / too many devices
// MongoDB deletes expired documents automatically (TTL index on expiresAt).
const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    familyId: { type: String, required: true },
    tokenHash: { type: String, required: true, unique: true },
    userAgent: { type: String, default: null },
    ip: { type: String, default: null },
    expiresAt: { type: Date, required: true },
    rotatedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
sessionSchema.index({ userId: 1, revokedAt: 1, rotatedAt: 1 });
sessionSchema.index({ familyId: 1 });

export const Session = mongoose.model('Session', sessionSchema);
