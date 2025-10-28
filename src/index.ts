import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import authRoutes from "./modules/auth/routes/authRoutes";
import productRoutes from "./modules/product/routes/productRoutes";
import cartRoutes from "./modules/cart/routes/cartRoutes";
import orderRoutes from "./modules/order/routes/orderRoutes";
import adminUserRoutes from "./modules/admin/routes/userManagementRoutes";
import adminAuditLogRoutes from "./modules/admin/routes/auditLogRoutes";
import profileRoutes from "./modules/user/routes/profileRoutes";

const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3001', 'http://127.0.0.1:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/audit-logs", adminAuditLogRoutes);
app.use("/api/profile", profileRoutes);

const port = Number(process.env.PORT ?? 3000);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
    console.log(`Server is fine`);
  });
}

export default app;
