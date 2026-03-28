import mongoose, { Schema, Document } from 'mongoose';

export interface IRole extends Document {
  name: string;
  type: 'debater' | 'judge';
  description: string;
  systemPrompt: string;
  icon?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['debater', 'judge'], required: true },
    description: { type: String, required: true },
    systemPrompt: { type: String, required: true },
    icon: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Role || mongoose.model<IRole>('Role', RoleSchema);
