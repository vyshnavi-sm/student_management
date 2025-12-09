import { IStudent, Student } from '../models/student.model';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

export class StudentService {
  async create(studentData: {
    fullName: string;
    email: string;
    password: string;
    dob: Date;
    gender: 'male' | 'female' | 'other';
  }): Promise<IStudent> {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(studentData.password, salt);
    
    const student = new Student({
      ...studentData,
      password: hashedPassword
    });
    
    return await student.save();
  }

  async findById(id: string): Promise<IStudent | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    
    return await Student.findById(id);
  }

  async findByEmail(email: string): Promise<IStudent | null> {
    return await Student.findOne({ email });
  }

  async update(id: string, updateData: {
    fullName?: string;
    email?: string;
    dob?: Date;
    gender?: 'male' | 'female' | 'other';
  }): Promise<IStudent | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    
    return await Student.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
  }

  async delete(id: string): Promise<boolean> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }
    
    const result = await Student.findByIdAndDelete(id);
    return !!result;
  }

  async getAll(page: number = 1, limit: number = 10): Promise<{
    students: IStudent[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const total = await Student.countDocuments();
    const students = await Student.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    return {
      students,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async toggleStatus(id: string): Promise<IStudent | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    
    const student = await Student.findById(id);
    if (!student) {
      return null;
    }
    
    student.isBlocked = !student.isBlocked;
    return await student.save();
  }
}