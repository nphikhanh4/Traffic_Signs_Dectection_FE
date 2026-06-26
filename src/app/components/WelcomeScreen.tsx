import { Camera, Search, List, Map } from 'lucide-react';

interface WelcomeScreenProps {
  onSuggestionClick: (suggestion: string) => void;
}

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  const suggestions = [
    { icon: Camera, label: '📷 Tải ảnh biển báo lên', action: 'upload' },
    { icon: Search, label: '🔍 Biển báo này có nghĩa gì?', action: 'search' },
    { icon: List, label: '📋 Danh sách biển báo phổ biến', action: 'list' },
    { icon: Map, label: '🗺 Tra cứu theo vùng', action: 'map' },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-6">
      <div className="flex flex-col items-center max-w-2xl">
        {/* Traffic sign icon */}
        <div className="mb-6">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ border: '4px solid #E74C3C', background: '#FDEDEC' }}
          >
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                stroke="#E74C3C"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="3" fill="#E74C3C" opacity="0.2" />
              <rect x="10" y="9" width="4" height="2" rx="1" fill="#E74C3C" />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h2
          className="mb-3 text-center"
          style={{ fontSize: '20px', fontWeight: 600, color: '#1A1A2E' }}
        >
          Xin chào! Tôi có thể giúp gì cho bạn?
        </h2>

        {/* Subtext */}
        <p
          className="mb-8 text-center"
          style={{ fontSize: '14px', color: '#5A5A72', lineHeight: 1.6 }}
        >
          Tải ảnh biển báo giao thông lên để nhận diện, hoặc đặt câu hỏi về luật giao thông Việt
          Nam.
        </p>

        {/* Suggestion chips */}
        <div className="flex flex-wrap gap-3 justify-center">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => onSuggestionClick(suggestion.action)}
              className="px-4 py-2 rounded-full border transition-all hover:border-[#1A7FD4] hover:bg-[#E8F3FC]"
              style={{
                borderColor: 'rgba(0, 0, 0, 0.15)',
                fontSize: '14px',
                color: '#1A1A2E',
                background: '#FFFFFF',
              }}
            >
              {suggestion.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
