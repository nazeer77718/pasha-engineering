import React, { useState, useEffect } from 'react';
import { categoryAPI, BACKEND_BASE_URL } from '../api';

const CategoryManager = ({ categories, refreshCategories, showToast }) => {
  const [name, setName] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editName, setEditName] = useState('');
  const [editImage, setEditImage] = useState(null);

  useEffect(() => {
    if (!editingCategory) {
      setEditName('');
      setEditImage(null);
    }
  }, [editingCategory]);

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error');
      return;
    }
    setImageFile(file);
  };

  const handleCreateCategory = async (event) => {
    event.preventDefault();
    if (!name.trim() || !imageFile) {
      showToast('Name and image are required', 'error');
      return;
    }

    setLoading(true);
    try {
      await categoryAPI.create(name.trim(), imageFile);
      setName('');
      setImageFile(null);
      showToast('Category created successfully', 'success');
      await refreshCategories();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Could not create category', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (category) => {
    setEditingCategory(category);
    setEditName(category.name);
    setEditImage(null);
  };

  const handleUpdateCategory = async (event) => {
    event.preventDefault();
    if (!editingCategory) return;
    if (!editName.trim() && !editImage) {
      showToast('Provide a new name or image to update', 'error');
      return;
    }

    setLoading(true);
    try {
      await categoryAPI.update(editingCategory.id, editName.trim() || editingCategory.name, editImage);
      showToast('Category updated successfully', 'success');
      setEditingCategory(null);
      await refreshCategories();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Could not update category', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    const confirmed = window.confirm('Delete this category and all its images? This cannot be undone.');
    if (!confirmed) return;

    setLoading(true);
    try {
      await categoryAPI.delete(categoryId);
      showToast('Category deleted successfully', 'success');
      await refreshCategories();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Could not delete category', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-6 shadow-soft">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-[0.24em]">Categories</p>
            <h2 className="text-3xl font-semibold text-slate-900">Manage all categories</h2>
            <p className="mt-2 text-slate-500 max-w-2xl">Create, update, and remove category collections with product-style thumbnails.</p>
          </div>
        </div>

        <form onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory} className="grid gap-4 sm:grid-cols-[1.6fr_1fr] items-end">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Category name</label>
            <input
              value={editingCategory ? editName : name}
              onChange={(e) => editingCategory ? setEditName(e.target.value) : setName(e.target.value)}
              placeholder="e.g. Gates, Doors, Roofing"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Category image</label>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500 transition hover:border-indigo-500 hover:bg-white">
              <span>{editingCategory ? (editImage ? editImage.name : 'Choose new thumbnail') : (imageFile ? imageFile.name : 'Upload category thumbnail')}</span>
              <input type="file" accept="image/*" className="hidden" onChange={editingCategory ? (e) => { const file = e.target.files[0]; if (file && file.type.startsWith('image/')) setEditImage(file); else showToast('Please select an image file', 'error'); } : handleImageChange} />
            </label>
          </div>

          <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
            <div className="space-y-1 text-sm text-slate-600">
              <p className="font-medium text-slate-900">{editingCategory ? 'Editing category' : 'Add new category'}</p>
              <p>{editingCategory ? 'Update the selected category name or upload a new image.' : 'Add a category thumbnail to improve the storefront.'}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {editingCategory && (
                <button type="button" onClick={() => setEditingCategory(null)} className="rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
                  Cancel edit
                </button>
              )}
              <button type="submit" disabled={loading} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-soft">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Category library</h3>
            <p className="mt-1 text-sm text-slate-500">Browse existing categories and maintain their metadata.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">{categories.length} categories</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article key={category.id} className="group overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="aspect-[4/3] bg-slate-100">
                <img
                  src={category.image_url.startsWith('http') ? category.image_url : `${BACKEND_BASE_URL}${category.image_url}`}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-3 p-6">
                <div>
                  <p className="text-lg font-semibold text-slate-900">{category.name}</p>
                  <p className="mt-2 text-sm text-slate-500">Added on {new Date(category.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => handleEditClick(category)} className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600">
                    Edit
                  </button>
                  <button onClick={() => handleDeleteCategory(category.id)} className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
          {categories.length === 0 && (
            <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
              No categories available yet. Create a category to begin building the catalog.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;
