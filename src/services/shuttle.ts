import api from "./api";

export interface Shuttle {
  id: number;
  identifier: string;
  status: string;
  battery_percentage: number;
}

export const getShuttles = async (): Promise<Shuttle[]> => {
  const response = await api.get("/shuttle/shuttles/");
  return response.data;
};