
import { useEffect, useState } from "react";
import {
  getRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from "./api";
import "./App.css";

const emptyForm = {
  title: "",
  cuisine: "Pakistani",
  cookTime: 30,
  notes: "",
  isFavorite: false,
};

function App() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadRecipes() {
    try {
      setLoading(true);
      setError("");
      const data = await getRecipes(search, cuisine);
      setRecipes(data);
    } catch (err) {
      setError(err.message || "Could not load recipes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecipes();
  }, [search, cuisine]);

  const visibleRecipes = favoritesOnly
    ? recipes.filter((recipe) => recipe.isFavorite)
    : recipes;

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  }

  function openEditForm(recipe) {
    setEditingId(recipe.id);
    setForm({
      title: recipe.title,
      cuisine: recipe.cuisine,
      cookTime: recipe.cookTime,
      notes: recipe.notes || "",
      isFavorite: recipe.isFavorite,
    });
    setShowForm(true);
    setError("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox"
        ? checked
        : name === "cookTime"
          ? Number(value)
          : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim() || !form.cuisine.trim()) {
      setError("Please enter a recipe title and cuisine.");
      return;
    }

    if (!Number.isInteger(form.cookTime) || form.cookTime < 1) {
      setError("Cooking time must be at least 1 minute.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await updateRecipe(editingId, form);
      } else {
        await createRecipe(form);
      }

      closeForm();
      await loadRecipes();
    } catch (err) {
      setError(err.message || "Could not save recipe.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this recipe?")) {
      return;
    }

    try {
      setError("");
      await deleteRecipe(id);
      await loadRecipes();
    } catch (err) {
      setError(err.message || "Could not delete recipe.");
    }
  }

  async function toggleFavorite(recipe) {
    try {
      setError("");
      await updateRecipe(recipe.id, {
        isFavorite: !recipe.isFavorite,
      });
      await loadRecipes();
    } catch (err) {
      setError(err.message || "Could not update favourite.");
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-icon">♨</span>
          <span>My Recipe Book</span>
        </a>
        <span className="topbar-note">Made with love & good food</span>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <p className="eyebrow">YOUR PERSONAL COLLECTION</p>
            <h1>Discover your next<br />favorite meal.</h1>
            <p className="hero-text">
              Keep your recipes organized, find inspiration,
              and save the dishes you love.
            </p>
            <button className="primary-button" onClick={openAddForm}>
              + Add a recipe
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">🍲</div>
        </section>

        <section className="toolbar">
          <div>
            <h2>Your recipes</h2>
            <p className="muted">
              {visibleRecipes.length} recipe(s) found
            </p>
          </div>

          <div className="filters">
            <input
              className="search-input"
              type="search"
              placeholder="Search recipes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              aria-label="Filter by cuisine"
            >
              <option value="All">All cuisines</option>
              <option value="Pakistani">Pakistani</option>
              <option value="Italian">Italian</option>
              <option value="Indian">Indian</option>
              <option value="Chinese">Chinese</option>
              <option value="Mexican">Mexican</option>
            </select>

            <button
              className={favoritesOnly ? "filter-button active" : "filter-button"}
              onClick={() => setFavoritesOnly(!favoritesOnly)}
            >
              ♥ Favorites
            </button>
          </div>
        </section>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <p className="status-message">Loading your recipes...</p>
        ) : visibleRecipes.length === 0 ? (
          <div className="empty-state">
            <span>🥗</span>
            <h3>No recipes found</h3>
            <p>Try another search or add your first recipe.</p>
            <button className="primary-button" onClick={openAddForm}>
              Add a recipe
            </button>
          </div>
        ) : (
          <section className="recipe-grid">
            {visibleRecipes.map((recipe) => (
              <article className="recipe-card" key={recipe.id}>
                <div className="recipe-art">
                  <span className="food-emoji">🍽️</span>
                  <button
                    className={recipe.isFavorite ? "heart favorited" : "heart"}
                    onClick={() => toggleFavorite(recipe)}
                    aria-label="Toggle favourite"
                    title="Toggle favourite"
                  >
                    {recipe.isFavorite ? "♥" : "♡"}
                  </button>
                </div>

                <div className="recipe-content">
                  <div className="recipe-meta">
                    <span className="cuisine-tag">{recipe.cuisine}</span>
                    <span>◷ {recipe.cookTime} min</span>
                  </div>

                  <h3>{recipe.title}</h3>
                  <p className="recipe-notes">
                    {recipe.notes || "A delicious recipe to try."}
                  </p>

                  <div className="card-actions">
                    <button
                      className="edit-button"
                      onClick={() => openEditForm(recipe)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => handleDelete(recipe.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={closeForm}>
          <section
            className="recipe-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">RECIPE COLLECTION</p>
                <h2>{editingId !== null ? "Edit recipe" : "Add a recipe"}</h2>
              </div>
              <button className="close-button" onClick={closeForm}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Recipe title
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Chicken Biryani"
                  required
                />
              </label>

              <label>
                Cuisine
                <select
                  name="cuisine"
                  value={form.cuisine}
                  onChange={handleChange}
                >
                  <option>Pakistani</option>
                  <option>Italian</option>
                  <option>Indian</option>
                  <option>Chinese</option>
                  <option>Mexican</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Cooking time (minutes)
                <input
                  name="cookTime"
                  type="number"
                  min="1"
                  value={form.cookTime}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Ingredients, instructions or special tips..."
                  rows="3"
                />
              </label>

              <label className="favorite-check">
                <input
                  name="isFavorite"
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={handleChange}
                />
                Mark as favorite
              </label>

              {error && (
                <div className="error-message" role="alert">{error}</div>
              )}

              <button
                className="primary-button submit-button"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId !== null ? "Save changes" : "Add recipe"}
              </button>
            </form>
          </section>
        </div>
      )}

      <footer className="footer">
        My Recipe Book · A little collection of delicious things.
      </footer>
    </div>
  );
}

export default App;
  