import request from '../utils/request.js';

// 获取监督面板统计数据
export function getMonitorStats() {
  return request({
    url: '/monitor/stats',
    method: 'get'
  });
}

// 获取实时活动日志
export function getActivityLog(limit = 20) {
  return request({
    url: '/monitor/activity',
    method: 'get',
    params: { limit }
  });
}
