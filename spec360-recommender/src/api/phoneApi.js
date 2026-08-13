const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export const fetchRecommendations = async (answers) => {
  const response = await fetch(`${API_URL}/api/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to get recommendations");
  }
  
  return response.json();
};

export const fetchPhones = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await fetch(`${API_URL}/api/phones${params ? `?${params}` : ""}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch phones");
  }
  
  return response.json();
};