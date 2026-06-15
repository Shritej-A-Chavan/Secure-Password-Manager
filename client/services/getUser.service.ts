import api from "@/lib/api";

export const loggedInUser = async () => {
  try {
    const res = await api.get("/users", {
      withCredentials: true,
    });
    return res.data;
  } catch (error: any) {
    return null;
  }
};
