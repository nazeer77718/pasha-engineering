import React, { useEffect, useState } from 'react';
import { adminAPI, BACKEND_BASE_URL } from '../api';

const ProfilePage = ({ adminProfile, refreshProfile, showToast }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (adminProfile) {
      setFormData({
        name: adminProfile.name || '',
        email: adminProfile.email || '',
        phone: adminProfile.phone || '',
      });
      setPhotoFile(null);
    }
  }, [adminProfile]);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error');
      return;
    }
    setPhotoFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await adminAPI.updateProfile(formData, photoFile);
      showToast('Profile updated successfully', 'success');
      await refreshProfile();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Could not update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-[0.24em]">Admin profile</p>
            <h2 className="text-3xl font-semibold text-slate-900">Your account details</h2>
            <p className="mt-2 text-slate-500 max-w-2xl">Keep your admin profile updated so the dashboard feels personal and trusted.</p>
          </div>
          <div className="flex items-center gap-4 rounded-3xl bg-slate-50 px-6 py-4">
            <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-200">
              {adminProfile?.photo_url ? (
                <img
                  src={adminProfile.photo_url.startsWith('http') ? adminProfile.photo_url : `${BACKEND_BASE_URL}${adminProfile.photo_url}`}
                  alt={adminProfile.name || adminProfile.username}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xl text-slate-500">👤</div>
              )}
            </div>
            <div>
              <p className="text-sm text-slate-500">Admin username</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{adminProfile?.username}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-soft">
        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700">Full name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email address</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Phone number</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <button type="submit" disabled={loading} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? 'Saving profile...' : 'Save profile'}
            </button>
          </div>

          <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div>
              <p className="text-sm font-medium text-slate-700">Profile image</p>
              <p className="mt-2 text-sm text-slate-500">Upload a photo to personalize the admin sidebar and top nav.</p>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500 hover:border-indigo-500">
              <span>{photoFile ? photoFile.name : 'Choose a profile photo'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
            {adminProfile?.photo_url && (
              <div className="rounded-3xl overflow-hidden bg-white shadow-sm">
                <img
                  src={adminProfile.photo_url.startsWith('http') ? adminProfile.photo_url : `${BACKEND_BASE_URL}${adminProfile.photo_url}`}
                  alt="Profile preview"
                  className="h-52 w-full object-cover"
                />
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
