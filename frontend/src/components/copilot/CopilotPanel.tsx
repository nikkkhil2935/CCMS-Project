import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useDropzone } from 'react-dropzone';
import { RootState } from '../../store';
import { addMessage, setIsStreaming, setError, clearChat } from '../../store/chatSlice';
import { updateFields, setRiskAssessment } from '../../store/complaintSlice';
import { Sparkles, UploadCloud, FileText, Info, ShieldAlert, MessageSquare, Loader2, Trash2, Paperclip, Zap, Check, Bot } from 'lucide-react';
import { ChatHistory } from './ChatHistory';
import { RiskAssessmentPanel } from '../risk-assessment/RiskAssessmentPanel';
import { Progress, ProgressLabel, ProgressValue } from '../ui/progress';

// Normal AI Thinking Animation - shown ONLY during normal text chat
const TextThinkingIndicator: React.FC = () => (
  <div className="flex items-center space-x-3 text-xs justify-start my-2">
    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shadow-xs shrink-0 border border-indigo-100">
      <Bot className="w-4 h-4 text-indigo-600" />
    </div>
    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-xs flex items-center space-x-2">
      <span className="text-xs text-gray-500 font-medium">AIVOA Co-Pilot is thinking</span>
      <span
        className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
        style={{ animationDelay: '0ms' }}
      />
      <span
        className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
        style={{ animationDelay: '150ms' }}
      />
      <span
        className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
        style={{ animationDelay: '300ms' }}
      />
    </div>
  </div>
);

// Document OCR Indicator - shown ONLY when uploading a file or pasting document text
const DocumentExtractionIndicator: React.FC<{ progress: number }> = ({ progress }) => (
  <div className="flex items-start space-x-3 text-xs justify-start my-2">
    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shadow-xs shrink-0 border border-indigo-100">
      <Zap className="w-4 h-4 text-indigo-600 animate-pulse" />
    </div>
    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-xs space-y-2 flex-1 max-w-[85%]">
      <div className="flex items-center justify-between">
        <ProgressLabel>Extracting tabular data via OCR...</ProgressLabel>
        <ProgressValue value={progress} />
      </div>
      <Progress aria-label="Extracting tabular data via OCR" value={progress} />
    </div>
  </div>
);

export const CopilotPanel: React.FC = () => {
  const dispatch = useDispatch();
  const sessionId = useSelector((state: RootState) => state.chat.sessionId);
  const complaintId = useSelector((state: RootState) => state.complaint.complaintId);
  const isStreaming = useSelector((state: RootState) => state.chat.isStreaming);
  const chatMessages = useSelector((state: RootState) => state.chat.messages);

  const [panelTab, setPanelTab] = useState<'chat' | 'insights'>('chat');
  const [inputPrompt, setInputPrompt] = useState('');
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [isThinking, setIsThinking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const samplePrompts = [
    { label: '👋 Say Hi', text: 'Hi! How can you help me today?' },
    { label: '💊 FDF Complaint', text: 'Apollo Pharmacy received complaint regarding Metformin 500mg tablets (Batch: MFN2026B). Customer reported chipped tablets and broken foil seals in 2 boxes.' },
    { label: '⚙️ API Contamination', text: 'Quality Control reported black particulate matter in Atorvastatin Calcium API batch ATV99812 from Sun Pharma plant on 2026-07-20.' },
    { label: '📝 Edit Batch', text: 'Sorry, the batch number is BMX24602 and the affected quantity is 48 capsules.' },
  ];

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isThinking, extractionProgress]);

  // Adjust textarea height dynamically
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputPrompt(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  // ─── File Upload ────────────────────────────────────────────────────────────
  const processFile = useCallback(async (file: File) => {
    if (!file) return;

    dispatch(setIsStreaming(true));
    setExtractionProgress(30);

    dispatch(addMessage({
      id: `user-upload-${Date.now()}`,
      role: 'user',
      content: `[Uploaded Document: ${file.name}]`,
      timestamp: new Date().toISOString()
    }));

    const formData = new FormData();
    formData.append('file', file);
    if (sessionId) formData.append('session_id', sessionId);
    if (complaintId) formData.append('complaint_id', complaintId);

    try {
      setExtractionProgress(65);
      const response = await fetch('/api/v1/chat/upload-document', {
        method: 'POST',
        body: formData
      });

      if (!response.body) throw new Error('Failed to parse document stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'complaint_update') {
                dispatch(updateFields({
                  complaint: data.complaint,
                  fields: data.updated_fields || []
                }));
                setExtractionProgress(90);
              } else if (data.type === 'risk_assessment') {
                dispatch(setRiskAssessment(data.assessment));
              } else if (data.type === 'chat_message') {
                dispatch(addMessage({
                  id: `ai-${Date.now()}`,
                  role: 'assistant',
                  content: data.message,
                  timestamp: new Date().toISOString(),
                  tool_used: 'document_extraction_tool',
                  fields_updated: data.fields_updated
                }));
              }
            } catch (err) {
              console.error(err);
            }
          }
        }
      }
      setExtractionProgress(100);
    } catch (err: any) {
      dispatch(setError(err.message || 'File upload failed'));
    } finally {
      dispatch(setIsStreaming(false));
      setTimeout(() => setExtractionProgress(0), 1200);
    }
  }, [dispatch, sessionId, complaintId]);

  const processPastedText = async (text: string) => {
    if (!text.trim()) return;

    dispatch(setIsStreaming(true));
    setExtractionProgress(20);
    setPastedText('');
    setPasteModalOpen(false);

    dispatch(addMessage({
      id: `user-paste-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    }));

    try {
      setExtractionProgress(50);
      const response = await fetch('/api/v1/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          complaint_id: complaintId,
          message: text
        })
      });

      if (!response.body) throw new Error('No stream body received');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'complaint_update') {
                dispatch(updateFields({
                  complaint: data.complaint,
                  fields: data.updated_fields || []
                }));
                setExtractionProgress(85);
              } else if (data.type === 'risk_assessment') {
                dispatch(setRiskAssessment(data.assessment));
              } else if (data.type === 'chat_message') {
                dispatch(addMessage({
                  id: `ai-${Date.now()}`,
                  role: 'assistant',
                  content: data.message,
                  timestamp: new Date().toISOString(),
                  tool_used: data.tool_used,
                  fields_updated: data.fields_updated
                }));
              }
            } catch (err) {
              console.error(err);
            }
          }
        }
      }
      setExtractionProgress(100);
    } catch (err: any) {
      dispatch(setError(err.message || 'Error processing request'));
    } finally {
      dispatch(setIsStreaming(false));
      setTimeout(() => setExtractionProgress(0), 1200);
    }
  };

  // ─── Text Chat Submit ────────────────────────────────────────────────────────
  const handleTextSubmit = async (textToSend: string) => {
    if (!textToSend.trim() || isStreaming) return;

    const userMessage = textToSend.trim();
    setInputPrompt('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    dispatch(addMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    }));

    dispatch(setIsStreaming(true));
    setIsThinking(true);

    try {
      const response = await fetch('/api/v1/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          complaint_id: complaintId,
          message: userMessage
        })
      });

      if (!response.body) throw new Error('No stream body received');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'complaint_update') {
                dispatch(updateFields({
                  complaint: data.complaint,
                  fields: data.updated_fields || []
                }));
              } else if (data.type === 'risk_assessment') {
                dispatch(setRiskAssessment(data.assessment));
              } else if (data.type === 'chat_message') {
                setIsThinking(false);
                dispatch(addMessage({
                  id: `ai-${Date.now()}`,
                  role: 'assistant',
                  content: data.message,
                  timestamp: new Date().toISOString(),
                  tool_used: data.tool_used,
                  fields_updated: data.fields_updated
                }));
              }
            } catch (err) {
              console.error(err);
            }
          }
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Error processing request'));
    } finally {
      dispatch(setIsStreaming(false));
      setIsThinking(false);
    }
  };

  // Dropzone setup
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      processFile(acceptedFiles[0]);
    }
  }, [processFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    accept: {
      'application/pdf': ['.pdf'],
      'message/rfc822': ['.eml', '.msg'],
      'text/plain': ['.txt', '.md']
    }
  });

  return (
    <div {...getRootProps()} className="w-full lg:w-[48%] h-full bg-[#F8FAFC] flex flex-col border-l border-gray-200 relative p-5 lg:p-6 overflow-hidden space-y-3">
      <input {...getInputProps()} />
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".pdf,.eml,.msg,.txt,.md,.docx"
        onChange={(e) => {
          if (e.target.files?.[0]) processFile(e.target.files[0]);
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200 shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 leading-tight">AIVOA Intake Co-Pilot</h2>
            <p className="text-[10px] text-gray-500 font-medium">Pharmaceutical Complaint Intelligence</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {chatMessages.length > 0 && (
            <button
              onClick={() => dispatch(clearChat())}
              title="Clear chat history"
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setPanelTab(panelTab === 'chat' ? 'insights' : 'chat')}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition flex items-center gap-1 border ${
              panelTab === 'insights'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            {panelTab === 'chat' ? <ShieldAlert className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
            <span>{panelTab === 'chat' ? 'Risk Insights' : 'Intake Workspace'}</span>
          </button>
        </div>
      </div>

      {panelTab === 'insights' ? (
        <RiskAssessmentPanel />
      ) : (
        <div className="flex-1 flex flex-col min-h-0 space-y-3">
          {/* Scrollable Container */}
          <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-3 pr-1">
            {/* Drag & Drop Card */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`w-full bg-white border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition hover:border-indigo-500 hover:bg-indigo-50/20 flex flex-col items-center justify-center space-y-1.5 ${
                isDragActive ? 'border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-200' : 'border-gray-300'
              }`}
            >
              <UploadCloud className="w-7 h-7 text-indigo-600" />
              <p className="text-xs font-semibold text-gray-800">
                Drag &amp; drop complaint file (PDF / Email / TXT)
              </p>
              <p className="text-[11px] text-indigo-600 hover:underline font-medium">
                or click to select file
              </p>
            </div>

            {/* Paste Button & Formats Info */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setPasteModalOpen(true)}
                className="bg-white border border-gray-200 hover:bg-gray-50 p-2.5 rounded-xl text-xs font-semibold text-gray-700 flex items-center justify-center space-x-1.5 shadow-2xs transition"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-600" />
                <span>Paste Text / Email</span>
              </button>

              <div className="bg-emerald-50/80 border border-emerald-200 px-3 py-2 rounded-xl text-[11px] text-emerald-900 flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-medium truncate">PDF, DOCX, TXT, EML (&lt;10MB)</span>
              </div>
            </div>

            {/* Extraction Progress Indicator - Shown ONLY during document uploads */}
            {extractionProgress > 0 && (
              <DocumentExtractionIndicator progress={extractionProgress} />
            )}

            {/* Chat History */}
            {chatMessages.length > 0 && (
              <div className="space-y-3 pt-1">
                <ChatHistory />
              </div>
            )}

            {/* Normal Text Thinking Animation - Shown ONLY during text chat */}
            {isThinking && !extractionProgress && <TextThinkingIndicator />}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar shrink-0 pt-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Prompts:</span>
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleTextSubmit(p.text)}
                disabled={isStreaming}
                className="text-[11px] font-medium bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 text-gray-700 px-2.5 py-1 rounded-lg border border-gray-200 whitespace-nowrap transition shrink-0 shadow-2xs"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Screenshot-Matched Bottom Input Pill Container */}
          <div className="shrink-0 pt-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTextSubmit(inputPrompt);
              }}
              className="bg-white border border-gray-300 rounded-2xl px-3.5 py-2 flex items-center space-x-3 shadow-xs focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition"
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isStreaming}
                title="Attach complaint file"
                className="text-gray-400 hover:text-indigo-600 p-1 rounded-lg transition shrink-0"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={inputPrompt}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleTextSubmit(inputPrompt);
                  }
                }}
                disabled={isStreaming}
                placeholder="Type a message or paste a complaint..."
                className="flex-1 bg-transparent text-xs text-gray-900 placeholder-gray-400 focus:outline-none resize-none py-1 max-h-28 leading-relaxed"
              />

              <button
                type="submit"
                disabled={!inputPrompt.trim() || isStreaming}
                className="w-9 h-9 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition shadow-xs shrink-0"
              >
                {isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Paste Text / Email */}
      {pasteModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" /> Paste Raw Complaint / Email
              </h3>
            </div>
            <textarea
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste email body, phone transcript, or in-depth complaint notes here..."
              className="w-full p-3 border border-gray-300 rounded-xl text-xs font-normal focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setPasteModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                onClick={() => processPastedText(pastedText)}
                disabled={!pastedText.trim()}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl transition shadow-xs"
              >
                Extract Details &amp; Auto-Fill Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
