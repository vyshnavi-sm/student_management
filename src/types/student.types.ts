import "express-session";

declare module "express-session" {
  interface SessionData {
    studentId?: string;
    studentName?: string;
  }
}

export interface CreateStudentRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  dob: string; 
  gender: 'male' | 'female' | 'other';
}

export interface UpdateStudentRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  dob?: string; 
  gender?: 'male' | 'female' | 'other';
}

export interface StudentResponse {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  dob: Date;
  gender: 'male' | 'female' | 'other';
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStudent {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  dob: Date;
  gender: 'male' | 'female' | 'other';
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}
