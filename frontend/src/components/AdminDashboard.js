import React from 'react';
import { BACKEND_BASE_URL } from '../api';

const AdminDashboard = ({ stats, onRefresh }) => {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Live insights</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Dashboard overview</h2>
            <p className="mt-3 text-slate-500">See how many categories and images are live, plus recent activity from the catalog.</p>
          </div>
          <button onClick={onRefresh} className="rounded-3xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
            Refresh stats
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
            <p className="text-sm text-slate-500">Total categories</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stats?.totalCategories ?? '—'}</p>
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
            <p className="text-sm text-slate-500">Total images</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stats?.totalImages ?? '—'}</p>
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
            <p className="text-sm text-slate-500">Recent uploads</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stats?.recentImages?.length ?? '—'}</p>
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
            <p className="text-sm text-slate-500">Latest admin</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stats?.adminName || 'Admin'}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Recent categories</h3>
              <p className="mt-1 text-sm text-slate-500">Latest category thumbnails and creation dates.</p>
            </div>
          </div>
          {stats?.recentCategories?.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {stats.recentCategories.map((category) => (
                <div key={category.id} className="flex items-center gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
                  <div className="h-20 w-20 overflow-hidden rounded-3xl bg-white">
                    {category.image_url ? (
                      <img
                        src={category.image_url.startsWith('http') ? category.image_url : `${BACKEND_BASE_URL}${category.image_url}`}
                        alt={category.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl text-slate-400">📁</div>
                    )}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-900">{category.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{new Date(category.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">No recent categories yet.</div>
          )}
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-slate-900">Latest image uploads</h3>
            <p className="mt-1 text-sm text-slate-500">Newest visuals from the category gallery.</p>
          </div>
          {stats?.recentImages?.length > 0 ? (
            <div className="grid gap-4">
              {stats.recentImages.map((image) => (
                <div key={image.id} className="overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50">
                  <img
                    src={image.image_url.startsWith('http') ? image.image_url : `${BACKEND_BASE_URL}${image.image_url}`}
                    alt="Recent upload"
                    className="h-52 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-4 p-4 text-sm text-slate-600">
                    <span>Category #{image.category_id}</span>
                    <span>{new Date(image.uploaded_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">No recent image uploads.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
