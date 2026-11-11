export const getCurrentUser = (propUser) => {
  if (propUser) return propUser;
  try {
    const saved = localStorage.getItem("trohub_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};
