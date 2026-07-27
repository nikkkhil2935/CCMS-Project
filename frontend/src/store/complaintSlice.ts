import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Complaint, RiskAssessment } from '../types/complaint';

interface ComplaintState {
  currentComplaint: Partial<Complaint> | null;
  complaintId: string | null;
  status: 'idle' | 'loading' | 'saved' | 'error';
  updatedFields: string[];
  riskAssessment: RiskAssessment | null;
  duplicateAlerts: Array<{ id: string; number: string; batch: string; product: string }>;
}

const initialState: ComplaintState = {
  currentComplaint: null,
  complaintId: null,
  status: 'idle',
  updatedFields: [],
  riskAssessment: null,
  duplicateAlerts: [],
};

export const complaintSlice = createSlice({
  name: 'complaint',
  initialState,
  reducers: {
    setComplaint: (state, action: PayloadAction<Partial<Complaint>>) => {
      state.currentComplaint = action.payload;
      if (action.payload.id) {
        state.complaintId = action.payload.id;
      }
    },
    updateFields: (state, action: PayloadAction<{ complaint: Partial<Complaint>; fields: string[] }>) => {
      state.currentComplaint = { ...(state.currentComplaint || {}), ...action.payload.complaint };
      state.updatedFields = action.payload.fields;
      if (action.payload.complaint.id) {
        state.complaintId = action.payload.complaint.id;
      }
    },
    clearUpdatedFields: (state) => {
      state.updatedFields = [];
    },
    setRiskAssessment: (state, action: PayloadAction<RiskAssessment>) => {
      state.riskAssessment = action.payload;
      if (state.currentComplaint) {
        state.currentComplaint = { ...state.currentComplaint, ...action.payload };
      }
    },
    setDuplicateAlerts: (state, action: PayloadAction<Array<{ id: string; number: string; batch: string; product: string }>>) => {
      state.duplicateAlerts = action.payload;
    },
    resetComplaint: (state) => {
      state.currentComplaint = null;
      state.complaintId = null;
      state.updatedFields = [];
      state.riskAssessment = null;
      state.duplicateAlerts = [];
    }
  },
});

export const {
  setComplaint,
  updateFields,
  clearUpdatedFields,
  setRiskAssessment,
  setDuplicateAlerts,
  resetComplaint
} = complaintSlice.actions;

export default complaintSlice.reducer;
