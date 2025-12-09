import { Router } from "express";
import { 
  getSignupPage, 
  getSigninPage, 
  signup, 
  signin,
  getHomepage,
  logout
} from "../controllers/student.controller";

import { 
    isStudentAuthenticated, 
    preventCaching, 
    redirectIfStudentLoggedIn 
} from "../middlewares/auth";

const router = Router();

router.get("/", preventCaching, redirectIfStudentLoggedIn, getSignupPage);

router.get(
  "/signin",
  preventCaching,
  redirectIfStudentLoggedIn,
  getSigninPage
);

router.get("/home", preventCaching, isStudentAuthenticated, getHomepage);

router.get("/logout", isStudentAuthenticated, logout);


router.post("/signup", signup);
router.post("/signin", signin);

export default router;
