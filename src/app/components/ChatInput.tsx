import { useState, useRef } from 'react';
import { Image, Camera, Send, X } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string, image?: File) => void;
  disabled?: boolean;
}

export function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (message.trim() || imageFile) {
      onSendMessage(message, imageFile || undefined);
      setMessage('');
      setImagePreview(null);
      setImageFile(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="px-6 py-4"
      style={{
        background: '#FFFFFF',
        boxShadow: '0 -2px 12px rgba(0, 0, 0, 0.06)',
      }}
    >
      {/* Image preview */}
      {imagePreview && (
        <div className="mb-3 flex items-start gap-2">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="rounded-lg"
              style={{ width: '80px', height: '80px', objectFit: 'cover' }}
            />
            <button
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#E74C3C] flex items-center justify-center hover:bg-[#c0392b] transition-colors"
            >
              <X size={14} color="white" />
            </button>
          </div>
        </div>
      )}

      {/* Input field */}
      <div
        className="flex items-center gap-3 px-4 py-2 rounded-full"
        style={{
          border: '0.5px solid rgba(0, 0, 0, 0.15)',
          background: '#FFFFFF',
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
          disabled={disabled}
        >
          <Image size={20} color="#5A5A72" />
        </button>

        <button className="p-1 hover:bg-gray-100 rounded transition-colors" disabled={disabled}>
          <Camera size={20} color="#5A5A72" />
        </button>

        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Nhập câu hỏi hoặc tải ảnh biển báo lên..."
          disabled={disabled}
          className="flex-1 outline-none bg-transparent"
          style={{
            fontSize: '15px',
            color: '#1A1A2E',
          }}
        />

        <button
          onClick={handleSend}
          disabled={disabled || (!message.trim() && !imageFile)}
          className="rounded-full flex items-center justify-center transition-all hover:opacity-90 disabled:opacity-50"
          style={{
            width: '40px',
            height: '40px',
            background: '#1A7FD4',
          }}
        >
          <Send size={18} color="white" />
        </button>
      </div>
    </div>
  );
}
