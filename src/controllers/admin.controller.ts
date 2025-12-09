import { Request, Response,NextFunction } from 'express';
import { StudentService } from '../services/student.service';
import { studentSignupSchema, studentUpdateSchema } from '../validations/student.validation';
import { CreateStudentRequest, UpdateStudentRequest } from '../types/student.types';
import dotenv from 'dotenv';
import { Student } from '../models/student.model';



dotenv.config();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD!;
const studentService = new StudentService();

export const getLoginPage = (req: Request, res: Response): void => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    
    return res.render("admin/login", {
        title: "Admin Log In",
        message: null,
        error: null,
    });
};
export const login = async (req: Request, res: Response): Promise<Response> => {
    try {
        const { email, password } = req.body;

        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            (req.session as any).admin = {
                id: "admin",
                email: ADMIN_EMAIL,
            };
            
            return res.json({
                success: true,
                message: 'Welcome back, BOSS',
                redirect: '/admin/dashboard'
            });
        } else {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
    } catch (error: any) {
        console.error("Admin login error: ", error.message);
        return res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again.'
        });
    }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  if (!req.session) {
    res.json({
      success: true,
      message: "Logged out successfully",
      redirect: "/admin/login",
    });
    return; 
  }

  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      res.status(500).json({
        success: false,
        message: "Error during logout",
      });
      return;
    }

    res.clearCookie("connect.sid");
    res.json({
      success: true,
      message: "Logged out successfully",
      redirect: "/admin/login",
    });
  });
};


export const getStats = async (req: Request, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const totalStudents = await Student.countDocuments();
        const blockedCount = await Student.countDocuments({ isBlocked: true });
        const activeCount = totalStudents - blockedCount;

        return res.json({
            success: true,
            stats: {
                total: totalStudents,
                active: activeCount,
                blocked: blockedCount,
            }
        });
    } catch (error) {
        console.error("Error fetching stats:", error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching statistics'
        });
    }
};

export const getDashboard = async (req: Request, res: Response): Promise<void> => {
    try {
        const admin = (req.session as any).admin;
        if (!admin) return res.redirect("/admin/login");
        
        const page = parseInt(req.query.page as string) || 1;
        const limit = 10; 
        const skip = (page - 1) * limit;

        const totalStudents = await Student.countDocuments();
        
        const students = await Student.find()
            .sort({createdAt: -1})
            .skip(skip)
            .limit(limit)
            .lean();

        const blockedCount = await Student.countDocuments({ isBlocked: true });
        const activeCount = totalStudents - blockedCount;

        const totalPages = Math.ceil(totalStudents / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
        res.setHeader("Pragma", "no-cache");
        res.setHeader("Expires", "0");

        res.render("admin/dashboard", { 
            title: "Admin dashboard", 
            admin,
            students,
            stats: {
                total: totalStudents,
                active: activeCount,
                blocked: blockedCount,
            },
            pagination: {
                currentPage: page,
                totalPages,
                hasNextPage,
                hasPrevPage,
                limit
            }
         });
    } catch (error) {
        console.error("Error loading dashboard:", error);
        res.status(500).send("Error loading dashboard");
    }
};

export const getAllStudents = async (req: Request, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }
        
        const page = parseInt(req.query.page as string) || 1;
        const limit = 10; 
        const skip = (page - 1) * limit;

        const totalStudents = await Student.countDocuments();
        
        const students = await Student.find()
            .sort({createdAt: -1})
            .skip(skip)
            .limit(limit)
            .lean();

        const totalPages = Math.ceil(totalStudents / limit);
        
        return res.json({
            success: true,
            data: {
                students,
                pagination: {
                    currentPage: page,
                    totalPages,
                    total: totalStudents,
                    limit
                }
            }
        });
    } catch (error) {
        console.error("Error fetching students:", error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching students'
        });
    }
};

export const addStudent = async (req: Request<{}, {}, CreateStudentRequest>, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const parsed = studentSignupSchema.safeParse(req.body);
        
        if (!parsed.success) {
            const firstError = parsed.error.issues?.[0]?.message || "Invalid input.";
            return res.status(400).json({
                success: false,
                error: firstError
            });
        }

        const { fullName, email, password, dob, gender } = parsed.data;

        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        if (age < 7 || age > 18) {
            return res.status(400).json({
                success: false,
                error: "Student age must be between 7 and 18 years."
            });
        }

        const existingStudent = await Student.findOne({ email });
        if (existingStudent) {
            return res.status(400).json({
                success: false,
                error: "A student with this email already exists."
            });
        }

        const student = await studentService.create({
            fullName,
            email,
            password,
            dob: birthDate,
            gender,
        });

        return res.status(200).json({
            success: true,
            message: "Student added successfully 🎉",
            student: {
                id: student._id,
                fullName: student.fullName,
                email: student.email
            }
        });
    } catch (error: any) {
        console.error("Add Student Error:", error);
        return res.status(500).json({
            success: false,
            error: "Internal server error. Please try again."
        });
    }
};


export const getStudent = async (req: Request, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const { studentId } = req.params;
        if (!studentId) {
            return res.status(400).json({
                success: false,
                error: "Student ID is required"
            });
        }
        
        const student = await studentService.findById(studentId);

        if (!student) {
            return res.status(404).json({
                success: false,
                error: "Student not found"
            });
        }

        return res.status(200).json({
            success: true,
            student: {
                _id: student._id,
                fullName: student.fullName,
                email: student.email,
                dob: student.dob,
                gender: student.gender,
                isBlocked: student.isBlocked
            }
        });
    } catch (error: any) {
        console.error("Get Student Error:", error);
        return res.status(500).json({
            success: false,
            error: "Internal server error"
        });
    }
};

export const updateStudent = async (req: Request, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const parsed = studentUpdateSchema.safeParse(req.body);
        
        if (!parsed.success) {
            const firstError = parsed.error.issues?.[0]?.message || "Invalid input.";
            return res.status(400).json({
                success: false,
                error: firstError
            });
        }

        const { studentId } = req.params;
        
        if (!studentId) {
            return res.status(400).json({
                success: false,
                error: "Student ID is required"
            });
        }

        const { fullName, email, dob, gender } = parsed.data;

        const student = await studentService.findById(studentId);
        
        if (!student) {
            return res.status(404).json({ 
                success: false, 
                error: "Student not found" 
            });
        }

        if (email && email !== student.email) {
            const existingStudent = await studentService.findByEmail(email);
            if (existingStudent) {
                return res.status(400).json({
                    success: false,
                    error: "A student with this email already exists."
                });
            }
        }

        const updateData: any = {};
        if (fullName) updateData.fullName = fullName;
        if (email) updateData.email = email;
        if (dob) updateData.dob = new Date(dob);
        if (gender) updateData.gender = gender;

        const updatedStudent = await studentService.update(studentId, updateData);

        return res.status(200).json({
            success: true,
            message: "Student updated successfully ✨",
            student: {
                id: updatedStudent?._id,
                fullName: updatedStudent?.fullName,
                email: updatedStudent?.email,
                dob: updatedStudent?.dob,
                gender: updatedStudent?.gender
            }
        });
    } catch (error: any) {
        console.error("Update Student Error:", error);
        return res.status(500).json({
            success: false,
            error: "Internal server error. Please try again."
        });
    }
};

export const deleteStudent = async (req: Request, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const { studentId } = req.params;

        if (!studentId) {
            return res.status(400).json({
                success: false,
                error: "Student ID is required"
            });
        }

        const student = await studentService.findById(studentId);

        if (!student) {
            return res.status(404).json({
                success: false,
                error: "Student not found"
            });
        }

        await studentService.delete(studentId);

        return res.status(200).json({
            success: true,
            message: `Student "${student.fullName}" deleted successfully`
        });
    } catch (error: any) {
        console.error("Delete Student Error:", error);
        return res.status(500).json({
            success: false,
            error: "Internal server error. Please try again."
        });
    }
};

export const toggleStudentStatus = async (req: Request, res: Response): Promise<Response> => {
    try {
        if (!req.session || !(req.session as any).admin) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        const { studentId } = req.params;

        const student = await studentService.toggleStatus(studentId);

        if (!student) {
            return res.status(404).json({ 
                success: false, 
                message: "Student not found" 
            });
        }

        return res.status(200).json({
            success: true,
            message: `Student ${student.isBlocked ? "blocked" : "unblocked"} successfully`,
            newStatus: student.isBlocked,
        });
    } catch (error) {
        console.error("Toggle status error:", error);
        return res.status(500).json({
            success: false, 
            message: "Internal server error"
        });
    }
};

export const redirectIfAdminLoggedIn = (req: Request, res: Response, next: NextFunction) => {
  if (req.session.admin) {
    return res.redirect("/admin/dashboard");
  }
  next();
};
