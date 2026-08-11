export function useAuth() {
  return {
    user: {
      id: 1,
      name: "Guest User",
      email: "guest@visstya.ai",
      role: "user",
    },
    loading: false,
    error: null,
    isAuthenticated: true,
    refresh: () => Promise.resolve(),
    logout: () => Promise.resolve(),
  };
}

