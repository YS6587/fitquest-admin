import request from '@/utils/request.js';

// 获取场馆设置
export function getGymSetting() {
  return request({
    url: '/gym-settings',
    method: 'get',
  });
}

// 保存场馆设置
export function saveGymSetting(data: {
  gymName: string;
  logoUrl?: string;
  contactPhone?: string;
  address?: string;
}) {
  return request({
    url: '/gym-settings',
    method: 'put',
    data,
  });
}
