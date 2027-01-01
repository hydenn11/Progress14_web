import React from 'react';

export function AuthAlert({ feedback, onDismiss }) {
  if (!feedback?.message) return null;

  const stylesByType = {
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    info: 'bg-sky-50 border-sky-200 text-sky-800',
  };

  const iconByType = {
    error: 'fa-circle-exclamation text-rose-500',
    success: 'fa-circle-check text-emerald-500',
    info: 'fa-circle-info text-sky-500',
  };

  const type = feedback.type || 'info';

  return (
    <div
      role="alert"
      className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 mb-4 ${stylesByType[type] || stylesByType.info}`}
    >
      <i className={`fa-solid ${iconByType[type] || iconByType.info} mt-0.5 text-sm shrink-0`}></i>
      <span className="flex-1 font-medium">{feedback.message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pesan"
          className="text-current opacity-60 hover:opacity-100 transition-opacity"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      )}
    </div>
  );
}

export function AuthDialogModal({ dialog, onClose }) {
  if (!dialog?.open) return null;

  const isError = dialog.type !== 'success';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 border border-slate-200 shadow-2xl">
        <div className="flex items-start gap-3.5">
          <div
            className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isError ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            <i
              className={`fa-solid ${
                isError ? 'fa-triangle-exclamation' : 'fa-circle-check'
              } text-base`}
            ></i>
          </div>
          <div className="flex-1">
            <h2 id="auth-dialog-title" className="text-sm font-bold text-[#00193F]">
              {dialog.title || (isError ? 'Gagal Masuk' : 'Informasi')}
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {dialog.message}
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors ${
              isError
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#16B3A3] hover:bg-[#109485]'
            }`}
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}