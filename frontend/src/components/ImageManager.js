import React, { useEffect, useState } from 'react';
import { imageAPI, BACKEND_BASE_URL } from '../api';

const ImageManager = ({ categories, showToast }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id || null);
  const [images, setImages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  useEffect(() => {
    if (selectedCategoryId) {
      loadImages();
    }
  }, [selectedCategoryId]);

  const loadImages = async () => {
    setLoading(true);
    try {
      const response = await imageAPI.getByCategory(selectedCategoryId);
      setImages(response.data);
    } catch (error) {
      console.error(error);
      showToast('Could not load images for the selected category', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error');
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedCategoryId || !selectedFile) {
      showToast('Select a category and image first', 'error');
      return;
    }

    setUploading(true);
    try {
      await imageAPI.upload(selectedCategoryId, selectedFile);
      setSelectedFile(null);
      showToast('Image uploaded successfully', 'success');
      await loadImages();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Failed to upload image', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    const confirmed = window.confirm('Delete this image permanently?');
    if (!confirmed) return;

    try {
      await imageAPI.delete(imageId);
      showToast('Image deleted successfully', 'success');
      setImages(images.filter((image) => image.id !== imageId));
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Failed to delete image', 'error');
    }
  };

  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-6 shadow-soft">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-[0.24em]">Images</p>
            <h2 className="text-3xl font-semibold text-slate-900">Upload and manage visuals</h2>
            <p className="mt-2 text-slate-500 max-w-2xl">Choose a category, upload new pictures, and keep image assets aligned with your storefront.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Selected category</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{selectedCategory?.name || 'No category selected'}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Images in category</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{images.length}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <label className="block text-sm font-medium text-slate-700">Choose category</label>
              <select
                value={selectedCategoryId || ''}
                onChange={(e) => setSelectedCategoryId(Number(e.target.value))}
                className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleUpload} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-medium text-slate-700">Upload image</p>
              <div className="mt-4 flex flex-col gap-4">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500 hover:border-indigo-500">
                  <span>{selectedFile ? selectedFile.name : 'Choose an image to upload'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
                <button type="submit" disabled={uploading} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {uploading ? 'Uploading...' : 'Upload Image'}
                </button>
              </div>
            </form>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <p className="text-sm font-medium text-slate-700">Category preview</p>
            <div className="mt-4 rounded-3xl overflow-hidden bg-white shadow-sm">
              {selectedCategory ? (
                <img
                  src={selectedCategory.image_url.startsWith('http') ? selectedCategory.image_url : `${BACKEND_BASE_URL}${selectedCategory.image_url}`}
                  alt={selectedCategory.name}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-slate-100 text-sm text-slate-500">Select a category to preview</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-soft">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Category image gallery</h3>
            <p className="mt-1 text-sm text-slate-500">Delete older assets and keep your product visuals fresh.</p>
          </div>
          <button onClick={loadImages} className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
            Refresh images
          </button>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-16 text-center text-slate-500">Loading images...</div>
        ) : images.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-16 text-center text-slate-500">No images found for this category yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((image) => (
              <div key={image.id} className="overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50">
                <img
                  src={image.image_url.startsWith('http') ? image.image_url : `${BACKEND_BASE_URL}${image.image_url}`}
                  alt={`Category upload ${image.id}`}
                  className="h-60 w-full object-cover"
                />
                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Uploaded</p>
                    <p className="mt-1 text-xs text-slate-500">{new Date(image.uploaded_at).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => handleDeleteImage(image.id)} className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageManager;
