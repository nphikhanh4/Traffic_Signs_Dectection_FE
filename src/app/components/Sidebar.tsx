import { ChevronLeft, MessageSquarePlus, Settings, LogOut, MessageSquare, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { ScrollArea } from '@radix-ui/react-scroll-area';
import { useState } from 'react';
import type { User as AppUser } from '../api';

export interface ChatHistoryItem {
  id: string;
  title: string;
  timestamp: string;
  group: 'Hôm nay' | 'Hôm qua' | 'Tuần này';
}

interface SidebarProps {
  onNewChat: () => void;
  chatHistory: ChatHistoryItem[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  user: AppUser;
  onLogout: () => void;
}

export function Sidebar({ onNewChat, chatHistory, activeChatId, onSelectChat, onDeleteChat, user, onLogout }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const groupedChats = chatHistory.reduce((acc, chat) => {
    if (!acc[chat.group]) {
      acc[chat.group] = [];
    }
    acc[chat.group].push(chat);
    return acc;
  }, {} as Record<string, ChatHistoryItem[]>);

  return (
    <div
      className="h-full flex flex-col transition-all duration-300"
      style={{
        width: collapsed ? '60px' : '280px',
        background: '#FFFFFF',
        borderRight: '1px solid rgba(0, 0, 0, 0.06)',
      }}
    >
      {/* Top accent strip */}
      <div
        className="h-[3px]"
        style={{
          background: 'linear-gradient(to right, #1A7FD4, #27AE60)',
        }}
      />

      {/* Logo area */}
      <div className="flex items-center justify-between p-4 border-b border-light">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: '#E74C3C' }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect x="8" y="2" width="8" height="20" rx="4" fill="rgba(255,255,255,0.18)" />
                  <circle cx="12" cy="7" r="2.2" fill="#FF6B6B" />
                  <circle cx="12" cy="12" r="2.2" fill="#FFD93D" />
                  <circle cx="12" cy="17" r="2.2" fill="#6BCB77" />
                </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: '16px', color: '#1A1A2E' }}>
              TrafficVision AI
            </span>
          </div>
        )}
        {collapsed && (
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center mx-auto"
            style={{ background: '#E74C3C' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
              <rect x="9" y="9" width="6" height="6" rx="1" fill="white" />
            </svg>
          </div>
        )}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronLeft size={20} color="#5A5A72" />
          </button>
        )}
      </div>

      {/* New Chat Button */}
      {!collapsed && (
        <div className="p-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 rounded-lg transition-all hover:opacity-90"
            style={{
              background: '#1A7FD4',
              color: 'white',
              height: '44px',
              fontWeight: 500,
              fontSize: '15px',
            }}
          >
            <MessageSquarePlus size={20} />
            <span>Cuộc trò chuyện mới</span>
          </button>
        </div>
      )}

      {collapsed && (
        <div className="p-2">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center rounded-lg transition-all hover:opacity-90"
            style={{
              background: '#1A7FD4',
              color: 'white',
              height: '44px',
            }}
          >
            <MessageSquarePlus size={20} />
          </button>
        </div>
      )}

      {/* Chat History List */}
      <ScrollArea className="flex-1 px-2">
        {!collapsed && (
          <div className="space-y-4 py-3">
            {Object.entries(groupedChats).map(([group, chats]) => (
              <div key={group}>
                <div
                  className="px-3 py-1 text-xs uppercase tracking-wide"
                  style={{ color: '#9A9AAF', fontWeight: 500 }}
                >
                  {group}
                </div>
                <div className="space-y-1">
                  {chats.map((chat) => (
                    <div
                      key={chat.id}
                      className="group flex items-start gap-2 rounded-lg transition-all hover:bg-[#E8F3FC] relative"
                      style={{
                        background: activeChatId === chat.id ? '#E8F3FC' : 'transparent',
                        borderLeft: activeChatId === chat.id ? '3px solid #1A7FD4' : '3px solid transparent',
                      }}
                    >
                      <button
                        onClick={() => onSelectChat(chat.id)}
                        className="flex min-w-0 flex-1 items-start gap-2 px-3 py-2 text-left"
                        title={chat.title}
                      >
                        <MessageSquare size={16} className="mt-1 flex-shrink-0" color="#5A5A72" />
                        <div className="flex-1 min-w-0">
                          <div
                            className="truncate"
                            style={{
                              fontSize: '14px',
                              color: '#1A1A2E',
                              fontWeight: activeChatId === chat.id ? 600 : 400,
                            }}
                          >
                            {chat.title}
                          </div>
                          <div style={{ fontSize: '12px', color: '#9A9AAF' }}>{chat.timestamp}</div>
                        </div>
                      </button>
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          onDeleteChat(chat.id);
                        }}
                        className="mr-2 mt-2 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md opacity-0 transition-all hover:bg-white group-hover:opacity-100 focus:opacity-100"
                        title="Xóa đoạn chat"
                        aria-label={`Xóa ${chat.title}`}
                      >
                        <Trash2 size={15} color="#A93226" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {chatHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                <div className="mb-3 opacity-40">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12h18M12 3v18"
                      stroke="#5A5A72"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <p style={{ fontSize: '13px', color: '#9A9AAF', lineHeight: 1.5 }}>
                  Chưa có lịch sử. Bắt đầu cuộc trò chuyện mới!
                </p>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* User section */}
      <div
        className="p-3 border-t"
        style={{ background: '#EEF2F7', borderColor: 'rgba(0, 0, 0, 0.06)' }}
      >
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9 rounded-full overflow-hidden bg-[#1A7FD4] flex items-center justify-center">
              <AvatarFallback className="text-white font-medium">NA</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div style={{ fontSize: '14px', fontWeight: 500, color: '#1A1A2E' }}>
                {user.full_name || user.username}
              </div>
              <div style={{ fontSize: '12px', color: '#5A5A72' }}>Thành viên</div>
            </div>
            <div className="flex gap-2">
              <button className="p-1 hover:bg-white rounded">
                <Settings size={18} color="#5A5A72" />
              </button>
              <button onClick={onLogout} className="p-1 hover:bg-white rounded">
                <LogOut size={18} color="#5A5A72" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Avatar className="w-9 h-9 rounded-full overflow-hidden bg-[#1A7FD4] flex items-center justify-center">
              <AvatarFallback className="text-white font-medium">NA</AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>
    </div>
  );
}
