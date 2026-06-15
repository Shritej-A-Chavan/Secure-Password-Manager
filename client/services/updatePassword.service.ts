import api from "@/lib/api";

interface UpdatePasswordRequest {
  id: number;
  site: string;
  username: string;
  password: string;
}

export const updatePassword = async (payload: UpdatePasswordRequest) => {
  try {
    const res = await api.put(`/credentials/${payload.id}`, payload, {
      withCredentials: true,
    });

    return res.data;
  } catch (error: any) {
    console.error("Failed to update password:", error);

    throw new Error(
      error?.response?.data?.message || "Failed to update password"
    );
  }
};
