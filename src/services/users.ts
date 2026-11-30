import api from "./api";

export interface CreateUserData {
  username: string;
  password: string;
  first_name: string;
  last_name: string;
  email: string;
  role: "ADMIN" | "AUDITOR" | "TECHNICIAN";
}

export const getUsers = async () => {
  const response = await api.get("/accounts/users/");
  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];
};

export const createUser = async (data: CreateUserData) => {
  const response = await api.post("/accounts/users/", data);
  return response.data;
};

export const deactivateUser = async (userId: number) => {
  const response = await api.delete(`/accounts/users/${userId}/`);
  return response.data;
};

export const resetUserPassword = async (
  userId: number,
  password: string
) => {
  const response = await api.post(
    `/accounts/users/${userId}/reset-password/`,
    { password }
  );

  return response.data;
};