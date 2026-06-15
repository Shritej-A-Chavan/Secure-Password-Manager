import api from "@/lib/api";

export const getPasswords = async (
  page: number = 0,
  size: number = 10,
  search: string = ""
) => {
  const response = await api.get("/credentials", {
    params: {
      page,
      size,
      search: search.trim(),
    },
    withCredentials: true,
  });

  return response.data;
};
