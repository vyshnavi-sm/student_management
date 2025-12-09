import { z } from 'zod';

export const studentSignupSchema = z.object({
  fullName: z.string()
    .min(2, "Full name must be at least 2 characters"),

  email: z.string()
    .email("Please enter a valid email address"),

  password: z.string()
    .min(6, "Password must be at least 6 characters"),

  dob: z.string()
    .nonempty("Date of birth is required")
    .refine((dateString) => {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return false;

      const today = new Date();

      const maxDate = new Date();
      maxDate.setFullYear(today.getFullYear() - 7); 

      const minDate = new Date();
      minDate.setFullYear(today.getFullYear() - 18); 

      return date >= minDate && date <= maxDate;
    }, {
      message: "Please enter a valid date of birth (age must be between 7 and 18 years)"
    }),

  gender: z.enum(['male', 'female', 'other']).refine((val) => val, {
    message: "Please select a gender"
  })
});


export const studentUpdateSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").optional(),
  email: z.string().email("Please enter a valid email address").optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  dob: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
});



