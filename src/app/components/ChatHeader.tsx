import { Download, Info } from 'lucide-react';

export function ChatHeader() {
  return (
    <div
      className="flex items-center justify-between px-6"
      style={{
        height: '60px',
        background: '#FFFFFF',
        borderBottom: '0.5px solid rgba(0, 0, 0, 0.08)',
      }}
    >
      <h1 style={{ fontSize: '16px', fontWeight: 600, color: '#1A1A2E' }}>
        Nhận diện biển báo giao thông
      </h1>
      <div className="flex items-center gap-3">
        <button className="p-2 hover:bg-gray-100 rounded">
          <Download size={18} color="#5A5A72" />
        </button>
        <button className="p-2 hover:bg-gray-100 rounded">
          <Info size={18} color="#5A5A72" />
        </button>
      </div>
    </div>
  );
}
