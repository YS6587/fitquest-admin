import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { corsConfig } from './config/cors.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import memberRoutes from './routes/memberRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import checkinRoutes from './routes/checkinRoutes.js';
import invitationRoutes from './routes/invitationRoutes.js';
import equipmentRoutes from './routes/equipmentRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import financeRoutes from './routes/financeRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import productRoutes from './routes/productRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import monitorRoutes from './routes/monitorRoutes.js';
import memberCardTypeRoutes from './routes/memberCardTypeRoutes.js';
import courseTypeRoutes from './routes/courseTypeRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import memberTagRoutes from './routes/memberTagRoutes.js';
import gymSettingRoutes from './routes/gymSettingRoutes.js';
import redeemRoutes from './routes/redeemRoutes.js';

const app: Express = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors(corsConfig));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    code: 200,
    message: 'OK',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/members', memberRoutes);
app.use('/api/v1/teams', teamRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/staff', staffRoutes);
app.use('/api/v1/checkins', checkinRoutes);
app.use('/api/v1/invitations', invitationRoutes);
app.use('/api/v1/equipment', equipmentRoutes);
// app.use('/api/v1/membership-types', membershipTypeRoutes);
app.use('/api/v1/finance', financeRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/achievements', achievementRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/monitor', monitorRoutes);
app.use('/api/v1/member-card-types', memberCardTypeRoutes);
app.use('/api/v1/course-types', courseTypeRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/member-tags', memberTagRoutes);
app.use('/api/v1/gym-settings', gymSettingRoutes);
app.use('/api/v1/redeems', redeemRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    code: 404,
    message: 'Route not found',
    errors: [],
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
