import { Request, Response } from 'express';
import mysql from 'mysql2/promise';
import { sequelize } from '../config/database.js';

// 数据库连接池（用于直接SQL查询）
const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'fitquest2026',
  database: 'fitness_gamification',
  charset: 'utf8mb4',
  connectionLimit: 10
});

// 获取监督面板统计数据
export async function getMonitorStats(req: Request, res: Response): Promise<void> {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // 并行查询所有统计数据
    const [
      [totalUsersResult],
      [todayActiveUsersResult],
      [todayCompletedTasksResult],
      [todayInvitationsResult],
      [activeTeamsResult],
      [totalTasksResult],
      [totalAchievementsResult],
      [totalProductsResult],
      [pendingInvitationsResult],
      [recentUsersResult],
      [recentTasksResult],
      [recentInvitationsResult]
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM users'),
      pool.query(`SELECT COUNT(DISTINCT user_id) as count FROM user_tasks WHERE status = 'completed' AND DATE(completed_at) = ?`, [today]),
      pool.query(`SELECT COUNT(*) as count FROM user_tasks WHERE status = 'completed' AND DATE(completed_at) = ?`, [today]),
      pool.query(`SELECT COUNT(*) as count FROM invitations WHERE DATE(created_at) = ?`, [today]),
      pool.query(`SELECT COUNT(*) as count FROM teams WHERE status = 'active'`),
      pool.query(`SELECT COUNT(*) as count FROM tasks WHERE is_active = 1`),
      pool.query(`SELECT COUNT(*) as count FROM achievements WHERE is_active = 1`),
      pool.query(`SELECT COUNT(*) as count FROM products WHERE is_active = 1`),
      pool.query(`SELECT COUNT(*) as count FROM invitations WHERE status = 'pending'`),
      pool.query(`SELECT DATE(created_at) as date, COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY DATE(created_at) ORDER BY date`),
      pool.query(`SELECT DATE(completed_at) as date, COUNT(*) as count FROM user_tasks WHERE status = 'completed' AND completed_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY DATE(completed_at) ORDER BY date`),
      pool.query(`SELECT DATE(created_at) as date, COUNT(*) as count FROM invitations WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY DATE(created_at) ORDER BY date`)
    ]);

    // 构建趋势数据
    const last7Days = Array.from({length: 7}, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const buildTrendData = (rawData: any[]) => {
      const dataMap = new Map(rawData.map((item: any) => [
        item.date.toISOString?.().split('T')[0] || item.date,
        parseInt(item.count)
      ]));
      return last7Days.map(date => ({
        date,
        count: dataMap.get(date) || 0
      }));
    };

    const responseData = {
      overview: {
        totalUsers: (totalUsersResult as any)[0].count,
        todayActiveUsers: (todayActiveUsersResult as any)[0].count,
        todayCompletedTasks: (todayCompletedTasksResult as any)[0].count,
        todayInvitations: (todayInvitationsResult as any)[0].count,
        activeTeams: (activeTeamsResult as any)[0].count,
        totalTasks: (totalTasksResult as any)[0].count,
        totalAchievements: (totalAchievementsResult as any)[0].count,
        totalProducts: (totalProductsResult as any)[0].count,
        pendingInvitations: (pendingInvitationsResult as any)[0].count
      },
      trends: {
        users: buildTrendData(recentUsersResult as any[]),
        tasks: buildTrendData(recentTasksResult as any[]),
        invitations: buildTrendData(recentInvitationsResult as any[])
      }
    };

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error: any) {
    console.error('Get monitor stats error:', error);
    res.status(500).json({
      success: false,
      message: '获取监督数据失败',
      error: error.message
    });
  }
}

// 获取实时活动日志
export async function getActivityLog(req: Request, res: Response): Promise<void> {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const allActivities: any[] = [];

    // 查询完成任务
    try {
      const [rows] = await pool.query(`
        SELECT 
          'task_completed' as type,
          u.name as user_name,
          t.title as details,
          ut.completed_at as time
        FROM user_tasks ut
        LEFT JOIN users u ON u.id = ut.user_id
        LEFT JOIN tasks t ON t.id = ut.task_id
        WHERE ut.status = 'completed'
        ORDER BY ut.completed_at DESC
        LIMIT ?
      `, [limit]);
      allActivities.push(...(rows as any[]));
    } catch (e) {
      console.warn('Query user_tasks failed:', e);
    }

    // 查询成就解锁
    try {
      const [rows] = await pool.query(`
        SELECT 
          'achievement_unlocked' as type,
          u.name as user_name,
          a.name as details,
          ua.created_at as time
        FROM user_achievements ua
        LEFT JOIN users u ON u.id = ua.user_id
        LEFT JOIN achievements a ON a.id = ua.achievement_id
        ORDER BY ua.created_at DESC
        LIMIT ?
      `, [limit]);
      allActivities.push(...(rows as any[]));
    } catch (e) {
      console.warn('Query user_achievements failed:', e);
    }

    // 查询邀约
    try {
      const [rows] = await pool.query(`
        SELECT 
          'invitation_created' as type,
          u.name as user_name,
          i.customer_name as details,
          i.created_at as time
        FROM invitations i
        LEFT JOIN users u ON u.id = i.user_id
        ORDER BY i.created_at DESC
        LIMIT ?
      `, [limit]);
      allActivities.push(...(rows as any[]));
    } catch (e) {
      console.warn('Query invitations failed:', e);
    }

    // 排序、截取
    allActivities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    const activities = allActivities.slice(0, limit);

    const responseData = activities.map((activity: any) => ({
      type: activity.type,
      time: activity.time,
      user: activity.user_name || '未知用户',
      details: activity.details || ''
    }));

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error: any) {
    console.error('Get activity log error:', error);
    res.status(500).json({
      success: false,
      message: '获取活动日志失败',
      error: error.message
    });
  }
}
