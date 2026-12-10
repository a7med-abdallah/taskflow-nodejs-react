import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../stores/authStore';
import { authApi } from '../api';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ user, accessToken }) => setAuth(user, accessToken),
  });
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ user, accessToken }) => setAuth(user, accessToken),
  });
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    // onSettled = success OR error -> always log out locally
    onSettled: () => {
      clearAuth(); // SocketProvider disconnects automatically
      queryClient.clear(); // remove cached data of the previous user
    },
  });
}
