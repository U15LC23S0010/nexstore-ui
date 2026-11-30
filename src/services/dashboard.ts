import api from "./api";

export interface DashboardSummary {
  total_locations: number;
  occupied_count: number;
  free_count: number;
}

export interface OccupancySnapshot {
  date: string;
  occupied_count: number;
  free_count: number;
}

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await api.get("/dashboard/summary/");
  return response.data;
};

export const getOccupancyHistory = async (): Promise<OccupancySnapshot[]> => {
  const response = await api.get("/dashboard/history/");
  return response.data;
};