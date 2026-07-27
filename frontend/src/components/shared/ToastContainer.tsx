import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { removeToast } from '../../store/uiSlice';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const ICONS = {
  success: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
  error: <XCircle className="w-4 h-4 text-red-500" />,
  info: <Info className="w-4 h-4 text-brand-500" />,
  warning: <AlertTriangle className="w-4 h-4 text-amber-500" />,
};

const BG = {
  success: 'bg-emerald-50 border-emerald-200',
  error: 'bg-red-50 border-red-200',
  info: 'bg-blue-50 border-blue-200',
  warning: 'bg-amber-50 border-amber-200',
};

const TEXT = {
  success: 'text-emerald-900',
  error: 'text-red-900',
  info: 'text-blue-900',
  warning: 'text-amber-900',
};

const ToastItem: React.FC<{ id: string; message: string; type: 'success' | 'error' | 'info' | 'warning' }> = ({ id, message, type }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(id)), 4000);
    return () => clearTimeout(timer);
  }, [id, dispatch]);

  return (
    <div
      className={`flex items-start space-x-3 px-4 py-3 rounded-xl border shadow-lg ${BG[type]} animate-slide-in`}
      style={{ animation: 'slideIn 0.3s ease-out' }}
    >
      <div className="shrink-0 mt-0.5">{ICONS[type]}</div>
      <p className={`text-xs font-semibold flex-1 ${TEXT[type]}`}>{message}</p>
      <button
        onClick={() => dispatch(removeToast(id))}
        className="shrink-0 text-gray-400 hover:text-gray-600 transition"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const toasts = useSelector((state: RootState) => state.ui.toasts);
  return (
    <div className="fixed top-20 right-4 z-[999] flex flex-col space-y-2 w-80">
      {toasts.map(t => (
        <ToastItem key={t.id} {...t} />
      ))}
    </div>
  );
};
