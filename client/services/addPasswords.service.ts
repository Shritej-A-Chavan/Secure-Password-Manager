import api from "@/lib/api";

interface AddPasswordRequest {
  site: string;
  username: string;
  password: string;
}

export const addPassword = async (payload: AddPasswordRequest) => {
  try {
    const res = await api.post("/credentials", payload, {
      withCredentials: true,
    });

    return res.data;
  } catch (error: any) {
    console.error("Failed to save password:", error);

    throw new Error(
      error?.response?.data?.message || "Failed to save password"
    );
  }
};
