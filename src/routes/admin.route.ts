import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { isAdminAuthenticated, preventCaching,  redirectIfAdminLoggedIn } from "../middlewares/auth";

const router = Router();

router.use(preventCaching);

router.get('/login', preventCaching, redirectIfAdminLoggedIn, adminController.getLoginPage);
router.post('/login', adminController.login);

router.post('/logout', adminController.logout);

router.get('/dashboard', preventCaching, isAdminAuthenticated, adminController.getDashboard);
router.get('/check-auth', preventCaching, isAdminAuthenticated, (req, res) => {
    res.status(200).json({ authenticated: true });
});
router.get('/stats', preventCaching, isAdminAuthenticated, adminController.getStats);

router.get('/students/all', preventCaching, isAdminAuthenticated, adminController.getAllStudents);  
router.get('/students/:studentId', preventCaching, isAdminAuthenticated, adminController.getStudent);  

router.post('/students', isAdminAuthenticated, adminController.addStudent);  
router.put('/students/:studentId', isAdminAuthenticated, adminController.updateStudent);  
router.delete('/students/:studentId', isAdminAuthenticated, adminController.deleteStudent);  
router.put('/students/toggle-status/:studentId', isAdminAuthenticated, adminController.toggleStudentStatus);  

export default router;
