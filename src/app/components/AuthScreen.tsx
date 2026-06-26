import { useState } from 'react';
import { Loader2, LogIn, UserPlus } from 'lucide-react';
import { api, storeToken, type User } from '../api';

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const submit = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const response =
        mode === 'login'
          ? await api.login(username.trim(), password)
          : await api.register(username.trim(), password, fullName.trim() || undefined);
      storeToken(response.access_token);
      onAuthenticated(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đăng nhập.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#F5F8FC' }}>
      <div
        className="w-full max-w-md rounded-lg p-6"
        style={{
          background: '#FFFFFF',
          border: '1px solid rgba(0,0,0,0.08)',
          boxShadow: '0 8px 24px rgba(20, 40, 80, 0.08)',
        }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: '#E74C3C' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
              <rect x="9" y="9" width="6" height="6" rx="1" fill="white" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#1A1A2E' }}>TrafficVision AI</h1>
            <p style={{ fontSize: '13px', color: '#5A5A72' }}>Đăng nhập để lưu lịch sử nhận diện</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5">
          <button
            onClick={() => setMode('login')}
            className="rounded-lg py-2"
            style={{ background: mode === 'login' ? '#1A7FD4' : '#EEF2F7', color: mode === 'login' ? '#FFF' : '#1A1A2E' }}
          >
            Đăng nhập
          </button>
          <button
            onClick={() => setMode('register')}
            className="rounded-lg py-2"
            style={{ background: mode === 'register' ? '#1A7FD4' : '#EEF2F7', color: mode === 'register' ? '#FFF' : '#1A1A2E' }}
          >
            Đăng ký
          </button>
        </div>

        <div className="space-y-3">
          {mode === 'register' && (
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Họ tên"
              className="w-full rounded-lg px-3 py-3 outline-none"
              style={{ border: '1px solid rgba(0,0,0,0.14)', fontSize: '14px' }}
            />
          )}
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Tên đăng nhập"
            className="w-full rounded-lg px-3 py-3 outline-none"
            style={{ border: '1px solid rgba(0,0,0,0.14)', fontSize: '14px' }}
          />
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit();
            }}
            type="password"
            placeholder="Mật khẩu"
            className="w-full rounded-lg px-3 py-3 outline-none"
            style={{ border: '1px solid rgba(0,0,0,0.14)', fontSize: '14px' }}
          />
        </div>

        {error && (
          <div className="mt-4 rounded-lg px-3 py-2" style={{ background: '#FDEDEC', color: '#A93226', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <button
          onClick={submit}
          disabled={isLoading}
          className="mt-5 w-full rounded-lg flex items-center justify-center gap-2 disabled:opacity-60"
          style={{ height: '44px', background: '#1A7FD4', color: '#FFFFFF', fontWeight: 600 }}
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : mode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
          {mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
        </button>
      </div>
    </div>
  );
}

