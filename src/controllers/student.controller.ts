import { Request, Response } from "express";
import { Student } from "../models/student.model";
import bcrypt from "bcrypt";
import { CreateStudentRequest, IStudent } from "../types/student.types"; 

export const getSignupPage = (req: Request, res: Response): void => {
  if (req.session && req.session.student) {
    res.redirect("/student/home");
    return;
  }
  res.render("student/signup");
};

export const getSigninPage = (req: Request, res: Response): void => {
  if (req.session && req.session.student) {
    res.redirect("/student/home");
    return;
  }
  res.render("student/signin");
};

export const signup = async (req: Request<{}, {}, CreateStudentRequest>, res: Response): Promise<void> => {
  try {
    const { fullName, email, phone, dob, gender, password } = req.body;

    const existing: IStudent | null = await Student.findOne({ email });
    if (existing) {
      res.status(400).json({ message: "Email already registered" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStudent = new Student({
      fullName,
      email,
      phone,
      dob,
      gender,
      password: hashedPassword,
    });

    await newStudent.save();

    res.status(200).json({
      message: "Sign up successful!",
      redirectUrl: "/student", 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

export const signin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const student: IStudent | null = await Student.findOne({ email });
    if (!student) {
      res.status(400).json({ message: "Invalid email or password" });
      return;
    }

    if (student.isBlocked) {
      res.status(403).json({ message: "Your account is blocked. Please contact support." });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, student.password);
    if (!isPasswordValid) {
      res.status(400).json({ message: "Invalid email or password" });
      return;
    }

    if (req.session) {
      req.session.student = {
        _id: student._id.toString(),
        fullName: student.fullName,
        email: student.email,
      };
      
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          res.status(500).json({ message: "Login failed. Please try again." });
          return;
        }
        
        res.status(200).json({
          message: "Login successful!",
          redirectUrl: "/student/home",
        });
      });
    } else {
      res.status(500).json({ message: "Session not available" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

export const getHomepage = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.session || !req.session.student) {
      res.redirect("/student");
      return;
    }

    const student: IStudent | null = await Student.findById(req.session.student._id);
    
    if (!student) {
      req.session.destroy((err) => {
        if (err) console.error("Session destroy error:", err);
      });
      res.redirect("/student");
      return;
    }

    if (student.isBlocked) {
      req.session.destroy((err) => {
        if (err) console.error("Session destroy error:", err);
      });
      res.redirect("/student");
      return;
    }

    res.render("student/home", { student });
  } catch (err) {
    console.error("Homepage error:", err);
    res.status(500).send("Server error");
  }
};

export const logout = (req: Request, res: Response): void => {
  if (req.session) {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.redirect("/student");
    });
  } else {
    res.redirect("/student");
  }
};