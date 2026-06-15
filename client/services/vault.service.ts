import api from "@/lib/api";

export const setupVault = async (data: {
  vaultSalt: string;
  vaultVerifier: string;
}) => {
  try {
    const response = await api.post("/vault/setup", data);

    return response.data;
  } catch (error: any) {
    const message = error?.response?.data?.message || "Failed to setup vault";

    throw new Error(message);
  }
};

export const getVaultMeta = async () => {
  try {
    const response = await api.get("/vault/meta");

    return response.data;
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      "Failed to fetch vault metadata";

    throw new Error(message);
  }
};