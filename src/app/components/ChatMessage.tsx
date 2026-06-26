import { Avatar, AvatarFallback } from '@radix-ui/react-avatar';
import { SignResultCard } from './SignResultCard';

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
  signResult?: SignResult;
  signResults?: SignResult[];
  imageUrl?: string;
  annotatedImageUrl?: string;
}

export interface SignResult {
    imageUrl: string;
    bbox?: number[];
    code: string;
    name: string;
    meaning?: string | null;
    actionRequired?: string | null;
    legalReference?: string | null;
    speedLimit?: number | null;
    confidence: number;
    category: 'Cấm' | 'Nguy hiểm' | 'Hiệu lệnh' | 'Chỉ dẫn';
}

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      {!isUser && (
        <Avatar className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0" style={{ background: '#F5A623' }}>
          <AvatarFallback>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L4 7v10l8 5 8-5V7l-8-5z" />
            </svg>
          </AvatarFallback>
        </Avatar>
      )}
      {isUser && (
        <Avatar className="w-7 h-7 rounded-full overflow-hidden bg-[#1A7FD4] flex items-center justify-center flex-shrink-0">
          <AvatarFallback className="text-white font-medium" style={{ fontSize: '12px' }}>
            NA
          </AvatarFallback>
        </Avatar>
      )}

      {/* Message content */}
      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`} style={{ maxWidth: isUser ? '60%' : '70%' }}>
        <div
          className="rounded-xl px-4 py-3"
          style={{
            background: isUser ? '#1A7FD4' : '#FFFFFF',
            color: isUser ? '#FFFFFF' : '#1A1A2E',
            border: isUser ? 'none' : '0.5px solid rgba(0, 0, 0, 0.1)',
            fontSize: '15px',
            lineHeight: 1.6,
          }}
        >
          {message.imageUrl && (
            <div className="mb-3">
              <img
                src={message.imageUrl}
                alt="Uploaded"
                className="rounded-lg max-w-full"
                style={{ maxHeight: '200px', objectFit: 'cover' }}
              />
            </div>
          )}
          <p style={{ whiteSpace: 'pre-wrap' }}>{message.content}</p>
        </div>

        {!isUser && message.annotatedImageUrl && (
          <div
            className="mt-3 rounded-lg overflow-hidden bg-white"
            style={{
              border: '1px solid rgba(0, 0, 0, 0.1)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              maxWidth: 'min(720px, 100%)',
            }}
          >
            <img
              src={message.annotatedImageUrl}
              alt="Ảnh đã vẽ khung nhận diện biển báo"
              className="block w-full h-auto"
              style={{ maxHeight: '520px', objectFit: 'contain' }}
            />
          </div>
        )}

        {/* Sign result card (AI only) */}
        {!isUser && (message.signResults?.length || message.signResult) && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(message.signResults?.length ? message.signResults : message.signResult ? [message.signResult] : []).map((result, index) => (
              <SignResultCard key={`${result.code}-${index}`} {...result} />
            ))}
          </div>
        )}

        {/* Timestamp */}
        <div className="mt-1 px-2" style={{ fontSize: '12px', color: '#9A9AAF' }}>
          {message.timestamp}
        </div>
      </div>
    </div>
  );
}

export function LoadingMessage() {
  return (
    <div className="flex gap-3 mb-6">
      <Avatar className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0" style={{ background: '#F5A623' }}>
        <AvatarFallback>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
            <path d="M12 2L4 7v10l8 5 8-5V7l-8-5z" />
          </svg>
        </AvatarFallback>
      </Avatar>

      <div
        className="rounded-xl px-4 py-3 flex gap-1"
        style={{
          background: '#FFFFFF',
          border: '0.5px solid rgba(0, 0, 0, 0.1)',
        }}
      >
        <div className="w-2 h-2 rounded-full bg-[#9A9AAF] animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 rounded-full bg-[#9A9AAF] animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 rounded-full bg-[#9A9AAF] animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}
