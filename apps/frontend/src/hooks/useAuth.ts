import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AuthUser } from "@atomquest/shared";
import { api } from "../lib/api";
import { useAuthStore } from "../store/auth";

export function useSession() {
  const setUser = useAuthStore((state) => state.setUser);
  return useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await api.get<{ user: AuthUser }>("/auth/me");
      setUser(data.user);
      return data.user;
    },
    retry: false
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const { data } = await api.post<{ user: AuthUser }>("/auth/login", input);
      return data.user;
    },
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(["session"], user);
    }
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation({
    mutationFn: async () => {
      await api.post("/auth/logout");
    },
    onSuccess: () => {
      setUser(null);
      queryClient.clear();
    }
  });
}
