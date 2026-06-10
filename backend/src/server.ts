import app from './app.js';
import { connectDatabase } from './config/database.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

async function startServer(): Promise<void> {
  try {
    // Connect to database
    await connectDatabase();

    // Sync database in development mode (only alter, don't force recreate)
    if (process.env.NODE_ENV === 'development') {
      try {
        const { syncDatabase } = await import('./config/database.js');
        await syncDatabase(false, true);
      } catch (syncError) {
        console.warn('⚠️ Database sync warning (server will still start):', (syncError as Error).message);
      }
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`✅ FitQuest Admin Backend is running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

startServer();
