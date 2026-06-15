import api from "@/lib/api";

export const getPasswords = async (
  page: number = 0,
  size: number = 10,
  search: string = ""
) => {
  try {
    const res = await api.get("/credentials", {
      params: {
        page,
        size,
        search,
      },
      withCredentials: true,
    });

    console.log(res.data);
    return res.data;
  } catch (error: any) {
    console.error("Failed to fetch passwords:", error);
    return null;
  }
};
