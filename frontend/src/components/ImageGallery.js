import React, { useEffect, useState } from 'react';
import { imageAPI, BACKEND_BASE_URL } from '../api';

const ImageGallery = ({ category, isAdmin, onBack }) => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchImages();
  }, [category.id]);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await imageAPI.getByCategory(category.id);
      setImages(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Could not load images for this category.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setError('');
    } else {
      setError('Please select a valid image file');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select an image before uploading.');
      return;
    }

    setUploadLoading(true);
    try {
      await imageAPI.upload(category.id, selectedFile);
      setSelectedFile(null);
      setShowUploadForm(false);
      await fetchImages();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to upload image');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    const confirmed = window.confirm('Delete this image permanently?');
    if (!confirmed) return;

    try {
      await imageAPI.delete(imageId);
      await fetchImages();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to delete image');
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button onClick={onBack} className="mb-3 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
              ← Back to categories
            </button>
            <h2 className="text-3xl font-semibold text-slate-900">{category.name}</h2>
            <p className="mt-2 text-sm font-medium uppercase tracking-[0.28em] text-slate-500">{images.length} image{images.length === 1 ? '' : 's'}</p>
          </div>
          {isAdmin && (
            <button onClick={() => setShowUploadForm(!showUploadForm)} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
              {showUploadForm ? 'Cancel upload' : 'Upload image'}
            </button>
          )}
        </div>

        {showUploadForm && isAdmin && (
          <form onSubmit={handleUpload} className="mt-6 grid gap-4 sm:grid-cols-[1.3fr_0.7fr]">
            <label className="flex cursor-pointer items-center justify-between rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-500 hover:border-indigo-500">
              <span>{selectedFile ? selectedFile.name : 'Choose an image to upload'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
            </label>
            <button type="submit" disabled={uploadLoading} className="rounded-3xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {uploadLoading ? 'Uploading…' : 'Submit image'}
            </button>
          </form>
        )}
      </div>

      {error && <div className="rounded-[28px] border border-rose-200 bg-rose-50 px-6 py-4 text-sm text-rose-700 shadow-soft">{error}</div>}

      {loading ? (
        <div className="rounded-[32px] border border-slate-200 bg-white p-20 text-center text-slate-500 shadow-soft">Loading category images…</div>
      ) : images.length === 0 ? (
        <div className="rounded-[32px] border border-dashed border-slate-300 bg-slate-50 p-20 text-center text-slate-500 shadow-soft">
          <p className="text-lg font-semibold">No images found yet.</p>
          {isAdmin && <p className="mt-2">Use the upload button above to add category images.</p>}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((img) => {
            const imageUrl = img.image_url.startsWith('http') ? img.image_url : `${BACKEND_BASE_URL}${img.image_url}`;
            return (
              <div key={img.id} className="overflow-hidden rounded-[32px] border border-slate-200 bg-slate-50 shadow-soft">
                <button
                  onClick={() => setPreviewImage(imageUrl)}
                  className="relative h-60 w-full overflow-hidden bg-slate-200 sm:h-72"
                >
                  <img
                    src={imageUrl}
                    alt={`${category.name} image`}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </button>
                <div className="space-y-3 p-4">
                  <div className="flex flex-col gap-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">Uploaded</p>
                      <p className="mt-1 text-xs">{new Date(img.uploaded_at).toLocaleDateString()}</p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {category.name}
                    </div>
                  </div>
                  {isAdmin && (
                    <button onClick={() => handleDeleteImage(img.id)} className="w-full rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-600">
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 sm:p-10">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-[32px] bg-slate-950 shadow-2xl">
            <button onClick={() => setPreviewImage(null)} className="absolute right-4 top-4 rounded-full bg-slate-800 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
              Close
            </button>
            <img src={previewImage} alt="Preview" className="h-[80vh] w-full object-contain bg-slate-950" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
