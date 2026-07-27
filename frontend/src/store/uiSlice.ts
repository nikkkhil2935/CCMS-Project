import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface UIState {
  activeTab: 'chat' | 'assessment' | 'history';
  isUploading: boolean;
  uploadProgress: number;
  highlightedFields: string[];
  toasts: Toast[];
}

const initialState: UIState = {
  activeTab: 'chat',
  isUploading: false,
  uploadProgress: 0,
  highlightedFields: [],
  toasts: [],
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<'chat' | 'assessment' | 'history'>) => {
      state.activeTab = action.payload;
    },
    setIsUploading: (state, action: PayloadAction<boolean>) => {
      state.isUploading = action.payload;
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    setHighlightedFields: (state, action: PayloadAction<string[]>) => {
      state.highlightedFields = action.payload;
    },
    addToast: (state, action: PayloadAction<Omit<Toast, 'id'>>) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      state.toasts.push({ ...action.payload, id });
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
  },
});

export const {
  setActiveTab,
  setIsUploading,
  setUploadProgress,
  setHighlightedFields,
  addToast,
  removeToast,
} = uiSlice.actions;
export default uiSlice.reducer;
