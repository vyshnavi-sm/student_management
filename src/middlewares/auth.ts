import { Request, Response, NextFunction } from "express";

export const redirectIfAdminLoggedIn = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.session && req.session.admin) {
    return res.redirect("/admin/dashboard");
  }
  next();
};

export const redirectIfStudentLoggedIn = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.session?.student) {
    return res.redirect("/student/home");  
  }
  next();
};



declare module "express-session" {
interface SessionData {
student?: any;
admin?: any;
}
}

export const isStudentAuthenticated = (req: Request, res: Response, next: NextFunction) => {
if (req.session.student) {
return next();
}
return res.redirect("/student/signin");
};

export const isAdminAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  if (req.session?.admin) {
    return next();
  }

  return res.redirect("/admin/login");
};


export const preventCaching = (req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
};
