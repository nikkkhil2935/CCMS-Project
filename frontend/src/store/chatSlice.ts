import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatMessage } from '../types/chat';

interface ChatState {
  sessionId: string | null;
  messages: ChatMessage[];
  isStreaming: boolean;
  activeTool: string | null;
  error: string | null;
}

const initialState: ChatState = {
  sessionId: localStorage.getItem('aivoa_session_id') || null,
  messages: [
    {
      id: 'welcome-1',
      role: 'assistant',
      content: 'Welcome to AIVOA Customer Complaint Management System. Describe a complaint in natural language, upload a PDF/email, or type an update to an active record.',
      timestamp: new Date().toISOString()
    }
  ],
  isStreaming: false,
  activeTool: null,
  error: null,
};

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setSessionId: (state, action: PayloadAction<string>) => {
      state.sessionId = action.payload;
      localStorage.setItem('aivoa_session_id', action.payload);
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setIsStreaming: (state, action: PayloadAction<boolean>) => {
      state.isStreaming = action.payload;
      if (!action.payload) {
        state.activeTool = null;
      }
    },
    setActiveTool: (state, action: PayloadAction<string | null>) => {
      state.activeTool = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearChat: (state) => {
      state.messages = [
        {
          id: 'welcome-1',
          role: 'assistant',
          content: 'Welcome to AIVOA Customer Complaint Management System. Describe a complaint in natural language, upload a PDF/email, or type an update to an active record.',
          timestamp: new Date().toISOString()
        }
      ];
      state.error = null;
    }
  },
});

export const {
  setSessionId,
  addMessage,
  setIsStreaming,
  setActiveTool,
  setError,
  clearChat
} = chatSlice.actions;

export default chatSlice.reducer;
