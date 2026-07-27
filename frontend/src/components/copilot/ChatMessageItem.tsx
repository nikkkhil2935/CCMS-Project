import React, { useState } from 'react';
import { ChatMessage } from '../../types/chat';
import { User, CheckCircle2, Copy, Check, FileText, CheckCheck } from 'lucide-react';

interface ChatMessageItemProps {
  message: ChatMessage;
}

// Format markdown text matching reference screenshot aesthetics
const FormattedMarkdownText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 leading-relaxed text-xs">
      {lines.map((line, lIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lIdx} className="h-1" />;

        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={lIdx} className="text-xs font-bold text-gray-900 mt-2 mb-1">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={lIdx} className="text-sm font-bold text-gray-900 mt-2 mb-1">
              {trimmed.slice(3)}
            </h3>
          );
        }

        const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);

        const renderedLine = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-gray-900">
                {part.slice(2, -2)}
              </strong>
            );
          } else if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code key={pIdx} className="bg-gray-100 border border-gray-200 text-indigo-700 font-mono px-1.5 py-0.5 rounded text-[11px]">
                {part.slice(1, -1)}
              </code>
            );
          }
          return <span key={pIdx}>{part}</span>;
        });

        if (trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const bulletContent = trimmed.replace(/^(?:•|-|\*)\s*/, '');
          const bulletParts = bulletContent.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={pIdx} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
            } else if (part.startsWith('`') && part.endsWith('`')) {
              return <code key={pIdx} className="bg-gray-100 border border-gray-200 text-indigo-700 font-mono px-1 py-0.5 rounded text-[11px]">{part.slice(1, -1)}</code>;
            }
            return <span key={pIdx}>{part}</span>;
          });

          return (
            <div key={lIdx} className="flex items-start space-x-2 pl-1 my-1">
              <span className="text-indigo-600 font-bold shrink-0 text-xs">•</span>
              <div className="flex-1 text-gray-800">{bulletParts}</div>
            </div>
          );
        }

        return <p key={lIdx} className="text-gray-800 leading-relaxed">{renderedLine}</p>;
      })}
    </div>
  );
};

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check if message is a document upload pill
  const isDocUpload = message.content.startsWith('[Upload') || message.content.startsWith('[File');
  const filename = isDocUpload
    ? message.content.replace(/^\[(?:Uploaded Document|Uploading Document|Upload):\s*/i, '').replace(/\]$/, '')
    : '';

  if (isUser && isDocUpload) {
    return (
      <div className="flex items-center justify-end space-x-3 my-2">
        <div className="bg-white border border-gray-200 shadow-xs px-4 py-3 rounded-2xl rounded-tr-none flex items-center space-x-3 max-w-[85%] hover:border-gray-300 transition">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center border border-red-100 shrink-0">
            <FileText className="w-5 h-5 text-red-500" />
          </div>
          <div className="flex-1 min-w-0 pr-2">
            <p className="text-xs font-semibold text-gray-900 truncate" title={filename}>
              {filename || 'Complaint_Document.pdf'}
            </p>
            <p className="text-[10px] text-gray-400 font-medium">PDF Document</p>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-blue-50 text-gray-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
          <User className="w-4 h-4 text-gray-500" />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-start space-x-3 text-xs ${isUser ? 'justify-end' : 'justify-start'} group my-2`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shadow-xs shrink-0 mt-0.5 border border-indigo-100">
          <CheckCheck className="w-4 h-4 text-indigo-600" />
        </div>
      )}

      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-xs space-y-2 relative transition-all ${
          isUser
            ? 'bg-indigo-600 text-white rounded-tr-none shadow-sm'
            : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none hover:border-gray-300'
        }`}
      >
        <div className={`flex items-center justify-between text-[10px] pb-1 border-b ${isUser ? 'border-indigo-500/50 text-indigo-100' : 'border-gray-100 text-gray-400'}`}>
          <span className="font-semibold">{isUser ? 'QA Officer' : 'AIVOA Co-Pilot'}</span>
          <div className="flex items-center space-x-2">
            <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            {!isUser && (
              <button
                onClick={handleCopy}
                title="Copy response"
                className="opacity-0 group-hover:opacity-100 hover:text-gray-700 p-0.5 rounded transition"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>

        <div className="font-sans">
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed text-white font-normal text-xs">{message.content}</p>
          ) : (
            <FormattedMarkdownText text={message.content} />
          )}
        </div>

        {message.fields_updated && message.fields_updated.length > 0 && (
          <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Populated {message.fields_updated.length} field(s)
            </span>
          </div>
        )}
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-50 text-gray-600 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 border border-blue-100">
          <User className="w-4 h-4 text-gray-500" />
        </div>
      )}
    </div>
  );
};
