import { createClientFromRequest } from "@/cloud/server-client";

// Who is calling an admin endpoint: null when signed out, otherwise the account and whether it is an administrator.
export async function adminCaller(request) {
  try {
    const user = await createClientFromRequest(request).auth.me();
    return { admin: user.role === "admin", id: user.id, userId: user.id, email: user.email };
  } catch (error) {
    if (error?.status === 401) return null;
    throw error;
  }
}
