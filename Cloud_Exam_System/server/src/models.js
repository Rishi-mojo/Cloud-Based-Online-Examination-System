import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
}, { timestamps: true });

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: { type: [String], validate: v => v.length >= 2 },
  correctOption: { type: Number, required: true },
  marks: { type: Number, default: 1, min: 1 }
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  durationMinutes: { type: Number, required: true, min: 1 },
  startsAt: Date,
  endsAt: Date,
  questions: [questionSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  published: { type: Boolean, default: true }
}, { timestamps: true });

const attemptSchema = new mongoose.Schema({
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [{ questionId: mongoose.Schema.Types.ObjectId, selectedOption: Number }],
  status: { type: String, enum: ['in_progress', 'submitted'], default: 'in_progress' },
  startedAt: { type: Date, default: Date.now },
  submittedAt: Date,
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 }
}, { timestamps: true });
attemptSchema.index({ exam: 1, student: 1 }, { unique: true });

export const User = mongoose.model('User', userSchema);
export const Exam = mongoose.model('Exam', examSchema);
export const Attempt = mongoose.model('Attempt', attemptSchema);
