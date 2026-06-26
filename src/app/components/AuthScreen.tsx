import { useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, Lock, LogIn, ShieldCheck, User, UserPlus } from 'lucide-react';
import { api, storeToken, type User as AuthUser } from '../api';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
}

const inputBaseStyle = {
  border: '1.5px solid rgba(0,0,0,0.09)',
  background: '#F8FAFD',
  color: '#1A1A2E',
  fontSize: '14px',
  transition: 'border-color 0.2s, background 0.2s',
};

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const submit = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng điền đầy đủ thông tin để tiếp tục.');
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
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div
      className="min-h-screen px-4 py-6 md:px-8"
      style={{
        background: 'linear-gradient(150deg, #EEF4FB 0%, #E8F3FA 45%, #EDF7F2 100%)',
      }}
    >
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.08fr_0.92fr]">

        {/* Left Panel */}
        <section
          className="hidden h-full min-h-[620px] overflow-hidden rounded-2xl lg:flex"
          style={{
            background: '#0D2137',
            boxShadow: '0 32px 80px rgba(13, 33, 55, 0.28)',
          }}
        >
          <div className="relative flex h-full w-full flex-col justify-between p-11">
            {/* Ambient blobs */}
            <div className="pointer-events-none absolute inset-0">
              <div style={{
                position: 'absolute', top: '-60px', left: '-60px',
                width: '320px', height: '320px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(234,97,68,0.22) 0%, transparent 70%)',
              }} />
              <div style={{
                position: 'absolute', bottom: '40px', right: '-40px',
                width: '260px', height: '260px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(39,174,132,0.18) 0%, transparent 70%)',
              }} />
              <div style={{
                position: 'absolute', top: '45%', left: '55%',
                width: '200px', height: '200px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.14) 0%, transparent 70%)',
              }} />
            </div>

            {/* Logo */}
            <div className="relative">
              <div className="mb-10 flex items-center gap-3">
                <div style={{
                  width: '48px', height: '48px', borderRadius: '14px',
                  background: 'linear-gradient(135deg, #E84545 0%, #C0392B 100%)',
                  boxShadow: '0 8px 24px rgba(232,69,69,0.38)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="8" y="2" width="8" height="20" rx="4" fill="rgba(255,255,255,0.18)" />
                    <circle cx="12" cy="7" r="2.2" fill="#FF6B6B" />
                    <circle cx="12" cy="12" r="2.2" fill="#FFD93D" />
                    <circle cx="12" cy="17" r="2.2" fill="#6BCB77" />
                  </svg>
                </div>
                <div>
                  <div style={{ color: '#FFFFFF', fontSize: '19px', fontWeight: 800, letterSpacing: '-0.3px' }}>
                    TrafficVision <span style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>AI</span>
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '12px', marginTop: '1px' }}>
                    Nhận diện & tư vấn biển báo
                  </div>
                </div>
              </div>

              <h1 style={{
                color: '#FFFFFF', fontSize: '36px', fontWeight: 800,
                lineHeight: 1.18, letterSpacing: '-0.5px', maxWidth: '440px',
              }}>
                Lái xe an toàn hơn — mỗi ngày, mọi tuyến đường.
              </h1>
              <p className="mt-4 max-w-md" style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px', lineHeight: 1.75 }}>
                Chụp ảnh biển báo, nhận phân tích tức thì và tra cứu lịch sử hội thoại bất cứ lúc nào.
              </p>
            </div>

            {/* Feature cards */}
            <div className="relative grid gap-3">
              {[
                { emoji: '📸', title: 'Phân tích ảnh tức thì', desc: 'Nhận diện biển báo và vùng phát hiện chính xác.' },
                { emoji: '💬', title: 'Hỏi tiếp tự nhiên', desc: 'Đặt câu hỏi dựa trên ảnh và lịch sử chat của bạn.' },
                { emoji: '📚', title: 'Tri thức có căn cứ', desc: 'Câu trả lời được tra cứu từ cơ sở tri thức chuyên ngành.' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-4 rounded-xl px-4 py-3.5"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '18px', flexShrink: 0,
                  }}>
                    {item.emoji}
                  </div>
                  <div>
                    <div style={{ color: '#FFFFFF', fontSize: '13.5px', fontWeight: 700 }}>{item.title}</div>
                    <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '12.5px', marginTop: '1px' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Panel */}
        <main className="flex justify-center">
          <div className="w-full max-w-[440px]">

            {/* Mobile logo */}
            <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
              <div style={{
                width: '42px', height: '42px', borderRadius: '12px',
                background: 'linear-gradient(135deg, #E84545, #C0392B)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect x="8" y="2" width="8" height="20" rx="4" fill="rgba(255,255,255,0.18)" />
                  <circle cx="12" cy="7" r="2.2" fill="#FF6B6B" />
                  <circle cx="12" cy="12" r="2.2" fill="#FFD93D" />
                  <circle cx="12" cy="17" r="2.2" fill="#6BCB77" />
                </svg>
              </div>
              <div>
                <div style={{ color: '#1A1A2E', fontSize: '18px', fontWeight: 800 }}>TrafficVision AI</div>
                <div style={{ color: '#7A7A92', fontSize: '12px' }}>Nhận diện biển báo giao thông</div>
              </div>
            </div>

            <div
              className="rounded-2xl p-7 sm:p-9"
              style={{
                background: '#FFFFFF',
                border: '1px solid rgba(0,0,0,0.06)',
                boxShadow: '0 24px 64px rgba(20,40,70,0.1)',
              }}
            >
              <div className="mb-7">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1"
                  style={{ background: '#EEF6FF', color: '#2563EB', fontSize: '12px', fontWeight: 600 }}>
                  <ShieldCheck size={13} />
                  Kết nối bảo mật
                </div>
                <h2 style={{ color: '#0F172A', fontSize: '26px', fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.4px' }}>
                  {mode === 'login' ? 'Chào mừng trở lại 👋' : 'Tạo tài khoản mới'}
                </h2>
                <p className="mt-1.5" style={{ color: '#64748B', fontSize: '14px', lineHeight: 1.65 }}>
                  {mode === 'login'
                    ? 'Đăng nhập để tiếp tục hội thoại và xem lịch sử phân tích của bạn.'
                    : 'Chỉ mất vài giây — lưu lịch sử phân tích và chat mọi lúc, mọi nơi.'}
                </p>
              </div>

              <div className="mb-6 grid grid-cols-2 rounded-xl p-1" style={{ background: '#F1F5F9' }}>
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => switchMode(m)}
                    className="rounded-lg py-2 transition-all"
                    style={{
                      background: mode === m ? '#FFFFFF' : 'transparent',
                      color: mode === m ? '#0F172A' : '#94A3B8',
                      boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                      fontSize: '14px',
                      fontWeight: 700,
                    }}
                  >
                    {m === 'login' ? 'Đăng nhập' : 'Đăng ký'}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {mode === 'register' && (
                  <label className="block">
                    <span className="mb-1.5 block" style={{ color: '#334155', fontSize: '13px', fontWeight: 600 }}>Họ và tên</span>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2" size={16} color="#94A3B8" />
                      <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="h-11 w-full rounded-xl pl-10 pr-4 outline-none"
                        style={inputBaseStyle}
                        onFocus={(e) => { e.target.style.borderColor = '#3B82F6'; e.target.style.background = '#FFFFFF'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.09)'; e.target.style.background = '#F8FAFD'; }}
                      />
                    </div>
                  </label>
                )}

                <label className="block">
                  <span className="mb-1.5 block" style={{ color: '#334155', fontSize: '13px', fontWeight: 600 }}>Tên đăng nhập</span>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2" size={16} color="#94A3B8" />
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Nhập tên đăng nhập"
                      className="h-11 w-full rounded-xl pl-10 pr-4 outline-none"
                      style={inputBaseStyle}
                      onFocus={(e) => { e.target.style.borderColor = '#3B82F6'; e.target.style.background = '#FFFFFF'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.09)'; e.target.style.background = '#F8FAFD'; }}
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block" style={{ color: '#334155', fontSize: '13px', fontWeight: 600 }}>Mật khẩu</span>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2" size={16} color="#94A3B8" />
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
                      type="password"
                      placeholder="Nhập mật khẩu"
                      className="h-11 w-full rounded-xl pl-10 pr-4 outline-none"
                      style={inputBaseStyle}
                      onFocus={(e) => { e.target.style.borderColor = '#3B82F6'; e.target.style.background = '#FFFFFF'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.09)'; e.target.style.background = '#F8FAFD'; }}
                    />
                  </div>
                </label>
              </div>

              {error && (
                <div className="mt-5 flex gap-2 rounded-xl px-4 py-3"
                  style={{ background: '#FEF2F2', color: '#B91C1C', fontSize: '13px', lineHeight: 1.55 }}>
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={submit}
                disabled={isLoading}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl transition-all disabled:opacity-60"
                style={{
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  color: '#FFFFFF',
                  fontSize: '14.5px',
                  fontWeight: 700,
                  boxShadow: '0 8px 20px rgba(37,99,235,0.28)',
                }}
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : mode === 'login' ? <LogIn size={17} /> : <UserPlus size={17} />}
                {mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
                {!isLoading && <ArrowRight size={16} />}
              </button>

              <p className="mt-5 text-center" style={{ color: '#94A3B8', fontSize: '13px' }}>
                {mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  style={{ color: '#2563EB', fontWeight: 700 }}
                >
                  {mode === 'login' ? 'Đăng ký ngay' : 'Đăng nhập'}
                </button>
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}