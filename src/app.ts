import express, { Application } from "express";
import path from "path";
import adminRoutes from "./routes/admin.route";
import studentRoutes from "./routes/student.route";
import session from 'express-session';

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "your_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: { 
      maxAge: 1000 * 60 * 60, 
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' 
    },
  })
);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "../public")));

app.use("/admin", adminRoutes);
app.use("/student", studentRoutes);

app.get("/", (req, res) => {
    res.redirect("/student");
});

export default app;