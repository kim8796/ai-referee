import mongoose, { Schema, Document } from 'mongoose';

export interface IDebateMessage {
  role: 'ai1' | 'ai2';
  content: string;
  createdAt: Date;
}

export interface IDebate extends Document {
  userId: mongoose.Types.ObjectId;
  topic: string;
  roles: {
    ai1: { roleId: mongoose.Types.ObjectId; name: string; systemPrompt: string };
    ai2: { roleId: mongoose.Types.ObjectId; name: string; systemPrompt: string };
  };
  judgeRole: { roleId: mongoose.Types.ObjectId; name: string; systemPrompt: string };
  messages: IDebateMessage[];
  status: 'debating' | 'awaiting_verdict' | 'evaluating' | 'completed';
  verdict?: { content: string; createdAt: Date };
  evaluation?: { content: string; createdAt: Date };
  createdAt: Date;
  updatedAt: Date;
}

const DebateSchema = new Schema<IDebate>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true },
    roles: {
      ai1: {
        roleId: { type: Schema.Types.ObjectId, ref: 'Role' },
        name: String,
        systemPrompt: String,
      },
      ai2: {
        roleId: { type: Schema.Types.ObjectId, ref: 'Role' },
        name: String,
        systemPrompt: String,
      },
    },
    judgeRole: {
      roleId: { type: Schema.Types.ObjectId, ref: 'Role' },
      name: String,
      systemPrompt: String,
    },
    messages: [
      {
        role: { type: String, enum: ['ai1', 'ai2'], required: true },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ['debating', 'awaiting_verdict', 'evaluating', 'completed'],
      default: 'debating',
    },
    verdict: {
      content: String,
      createdAt: Date,
    },
    evaluation: {
      content: String,
      createdAt: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Debate || mongoose.model<IDebate>('Debate', DebateSchema);
