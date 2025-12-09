import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  _id: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  password: string;
  dob: Date;
  gender: 'male' | 'female' | 'other';
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema: Schema = new Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  dob: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    required: true,
    enum: ['male', 'female', 'other']
  },
  isBlocked: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export const Student = mongoose.model<IStudent>('Student', StudentSchema);