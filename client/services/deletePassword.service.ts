import api from "@/lib/api";

export const deletePassword = async (id: number) => {
  try {
    const res = await api.delete(`/credentials/${id}`, {
      withCredentials: true,
    });

    return res.data;
  } catch (error: any) {
    console.error("Failed to delete password:", error);

    throw new Error(
      error?.response?.data?.message || "Failed to delete password"
    );
  }
};
