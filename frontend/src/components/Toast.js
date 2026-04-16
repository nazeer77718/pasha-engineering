import React from 'react';

const Toast = ({ toast }) => {
  if (!toast) return null;

  const baseStyles = 'fixed bottom-6 right-6 z-50 w-[calc(100%-2rem)] max-w-sm rounded-3xl p-4 shadow-soft sm:w-auto';
  const intentStyles = toast.type === 'error'
    ? 'bg-rose-500 text-white'
    : 'bg-slate-900 text-white';

  return (
    <div className={`${baseStyles} ${intentStyles}`}>
      <p className="text-sm font-semibold">{toast.type === 'error' ? 'Error' : 'Success'}</p>
      <p className="mt-2 text-sm leading-6">{toast.message}</p>
    </div>
  );
};

export default Toast;
