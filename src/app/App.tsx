import { useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar, type ChatHistoryItem } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChatMessage, LoadingMessage, type Message, type SignResult } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { AuthScreen } from './components/AuthScreen';
import {
  api,
  clearStoredToken,
  getStoredToken,
  type ChatMessageDto,
  type ChatSession,
  type Detection,
  type User,
} from './api';

function formatTime(value?: string) {
  const date = value ? new Date(value) : new Date();
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function groupChat(updatedAt: string): ChatHistoryItem['group'] {
  const date = new Date(updatedAt);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfToday) return 'Hôm nay';
  if (date >= startOfYesterday) return 'Hôm qua';
  return 'Tuần này';
}

function categoryLabel(category?: string | null): SignResult['category'] {
  if (category?.includes('cấm')) return 'Cấm';
  if (category?.includes('nguy hiểm') || category?.includes('cảnh báo')) return 'Nguy hiểm';
  if (category?.includes('hiệu lệnh')) return 'Hiệu lệnh';
  return 'Chỉ dẫn';
}

function detectionToSignResult(detection: Detection | undefined, imageUrl?: string): SignResult | undefined {
  if (!detection || !detection.code || !detection.name) return undefined;
  return {
    imageUrl: imageUrl || '',
    bbox: detection.bbox,
    code: detection.code,
    name: detection.name,
    meaning: detection.meaning,
    actionRequired: detection.action_required,
    legalReference: detection.legal_reference,
    speedLimit: detection.speed_limit,
    confidence: Math.round(detection.confidence * 100),
    category: categoryLabel(detection.category),
  };
}

function detectionsToSignResults(detections: Detection[] | undefined, imageUrl?: string): SignResult[] {
  return (detections || [])
    .map((detection) => detectionToSignResult(detection, imageUrl))
    .filter((result): result is SignResult => Boolean(result));
}

function chatSessionToHistory(chat: ChatSession): ChatHistoryItem {
  return {
    id: String(chat.id),
    title: chat.title,
    timestamp: formatTime(chat.updated_at),
    group: groupChat(chat.updated_at),
  };
}

function dtoToMessage(message: ChatMessageDto): Message {
  return {
    id: String(message.id),
    role: message.role === 'assistant' ? 'ai' : 'user',
    content: message.content,
    timestamp: formatTime(message.created_at),
    imageUrl: message.image_url || undefined,
    annotatedImageUrl: message.annotated_image_url || undefined,
    signResults: message.role === 'assistant'
      ? detectionsToSignResults(message.detections, message.annotated_image_url || message.image_url || undefined)
      : undefined,
  };
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState('');
  const [currentDetectedSigns, setCurrentDetectedSigns] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeChatIdNumber = useMemo(() => (activeChatId ? Number(activeChatId) : null), [activeChatId]);

  useEffect(() => {
    const boot = async () => {
      const token = getStoredToken();
      if (!token) {
        setBooting(false);
        return;
      }

      try {
        const currentUser = await api.me();
        setUser(currentUser);
        await loadChats();
      } catch {
        clearStoredToken();
      } finally {
        setBooting(false);
      }
    };
    boot();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  const loadChats = async () => {
    const chats = await api.listChats();
    setChatHistory(chats.map(chatSessionToHistory));
  };

  const handleAuthenticated = async (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setMessages([]);
    setActiveChatId(null);
    setCurrentDetectedSigns([]);
    await loadChats();
  };

  const handleLogout = () => {
    clearStoredToken();
    setUser(null);
    setMessages([]);
    setChatHistory([]);
    setActiveChatId(null);
    setCurrentDetectedSigns([]);
  };

  const handleNewChat = async () => {
    setMessages([]);
    setActiveChatId(null);
    setCurrentDetectedSigns([]);
    setError('');
  };

  const handleSelectChat = async (id: string) => {
    setIsLoading(true);
    setError('');
    try {
      const detail = await api.getChat(Number(id));
      setActiveChatId(id);
      setMessages(detail.messages.map(dtoToMessage));
      const latestDetectedSigns = [...detail.messages]
        .reverse()
        .find((message) => message.detected_signs?.length)?.detected_signs || [];
      setCurrentDetectedSigns(latestDetectedSigns);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch sử chat.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteChat = async (id: string) => {
    const chat = chatHistory.find((item) => item.id === id);
    const confirmed = window.confirm(`Xóa đoạn chat "${chat?.title || 'này'}"?`);
    if (!confirmed) return;

    setError('');
    try {
      await api.deleteChat(Number(id));
      setChatHistory((prev) => prev.filter((chat) => chat.id !== id));
      if (activeChatId === id) {
        setMessages([]);
        setActiveChatId(null);
        setCurrentDetectedSigns([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa đoạn chat.');
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    const suggestions: Record<string, string> = {
      upload: 'Tôi muốn tải ảnh biển báo lên để nhận diện',
      search: 'Biển báo cấm đi ngược chiều có nghĩa gì?',
      list: 'Cho tôi xem danh sách biển báo phổ biến',
      map: 'Khi gặp nhiều biển báo cùng lúc thì cần ưu tiên biển nào?',
    };
    handleSendMessage(suggestions[suggestion] || 'Tôi cần tư vấn về biển báo giao thông.');
  };

  const handleSendMessage = async (content: string, image?: File) => {
    if (!content.trim() && !image) return;

    const imageUrl = image ? URL.createObjectURL(image) : undefined;
    const userMessage: Message = {
      id: `local-${Date.now()}`,
      role: 'user',
      content: content || 'Đã gửi ảnh biển báo',
      timestamp: formatTime(),
      imageUrl,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError('');

    try {
      if (image) {
        const userQuestion = content || 'Phân tích ảnh biển báo và hướng dẫn người tham gia giao thông.';
        const response = await api.analyzeImage(image, userQuestion, activeChatIdNumber);
        setActiveChatId(String(response.chat_id));
        const detectedCodes = response.detections
          .map((detection) => detection.code)
          .filter((code): code is string => Boolean(code));
        setCurrentDetectedSigns(detectedCodes);
        const aiMessage: Message = {
          id: `ai-${Date.now()}`,
          role: 'ai',
          content: response.answer,
          timestamp: formatTime(),
          annotatedImageUrl: response.annotated_image || undefined,
          signResults: detectionsToSignResults(response.detections, imageUrl),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        const response = await api.chat(content, currentDetectedSigns, activeChatIdNumber);
        setActiveChatId(String(response.chat_id));
        const aiMessage: Message = {
          id: `ai-${Date.now()}`,
          role: 'ai',
          content: response.answer,
          timestamp: formatTime(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      }

      await loadChats();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối backend.');
    } finally {
      setIsLoading(false);
    }
  };

  if (booting) {
    return (
      <div className="h-screen flex items-center justify-center" style={{ background: '#F5F8FC', color: '#5A5A72' }}>
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="flex h-screen" style={{ background: '#F5F8FC' }}>
      <Sidebar
        onNewChat={handleNewChat}
        chatHistory={chatHistory}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <ChatHeader />

        {error && (
          <div className="mx-6 mt-4 rounded-lg px-4 py-3" style={{ background: '#FDEDEC', color: '#A93226', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestionClick={handleSuggestionClick} />
          ) : (
            <div className="h-full overflow-y-auto overflow-x-hidden px-6 py-6 pb-10">
              <div className="max-w-4xl mx-auto">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isLoading && <LoadingMessage />}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}
        </div>

        <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
      </div>
    </div>
  );
}
