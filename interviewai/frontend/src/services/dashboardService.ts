import api from './api';
import type { AnalyticsData, DashboardData } from '@/types';

export const dashboardService = {
  async analytics() {
    const { data } = await api.get('/users/me/analytics');
    return data.analytics as AnalyticsData;
  },
  async get() {
    const { data } = await api.get('/users/me/dashboard');
    return data.dashboard as DashboardData;
  },
};
