
const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export const getRecipes = (search = "", cuisine = "All") => {
  const p = new URLSearchParams();

  if (search) p.set("search", search);
  if (cuisine !== "All") p.set("cuisine", cuisine);

  const qs = p.toString();

  return request("/api/recipes" + (qs ? "?" + qs : ""));
};

export const createRecipe = (recipe) =>
  request("/api/recipes", {
    method: "POST",
    body: JSON.stringify(recipe),
  });

export const updateRecipe = (id, changes) =>
  request("/api/recipes/" + id, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });

export const deleteRecipe = (id) =>
  request("/api/recipes/" + id, {
    method: "DELETE",
  });
