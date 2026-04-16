import React from 'react';
import { BACKEND_BASE_URL } from '../api';

const CategoryGrid = ({ categories, onSelectCategory }) => {
  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Product Categories</p>
          </div>
          <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">{categories.length} categories</div>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center text-slate-500">
            No categories available yet. Please check back later.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category)}
                className="group overflow-hidden rounded-[32px] border border-slate-200 bg-slate-50 p-6 text-left transition hover:-translate-y-1 hover:border-indigo-300 hover:bg-white hover:shadow-lg"
              >
                <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
                  <img
                    src={category.image_url.startsWith('http') ? category.image_url : `${BACKEND_BASE_URL}${category.image_url}`}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-6 text-center">
                  <p className="text-xl font-semibold text-slate-900 transition group-hover:text-indigo-600">{category.name}</p>
                  <p className="mt-2 text-sm text-slate-500">Tap to view images and more details.</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoryGrid;
