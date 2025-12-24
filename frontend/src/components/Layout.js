import { useNavigate, useLocation } from 'react-router-dom';
import { Home, DollarSign, CreditCard, Activity, Users, LogOut } from 'lucide-react';

export default function Layout({ children, user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const navItems = [
    { icon: Home, label: 'الرئيسية', path: '/dashboard' },
    { icon: DollarSign, label: 'الإيرادات', path: '/income' },
    { icon: CreditCard, label: 'المصروفات', path: '/expenses' },
    { icon: Activity, label: 'الأنشطة', path: '/activities' },
    { icon: Users, label: 'المستخدمين', path: '/users' }
  ];

  return (
    <div data-testid="app-layout" className="min-h-screen bg-[#F7F6F2] pb-20" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2C3628] rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {user?.farm_name}
              </h1>
              <p className="text-xs text-[#5A5A5A]">{user?.name}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            data-testid="logout-button"
          >
            <LogOut className="w-5 h-5 text-[#D97757]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg">
        <div className="flex justify-around items-center py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                data-testid={`nav-${item.label}`}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center py-2 px-4 rounded-lg transition-all ${
                  isActive
                    ? 'text-[#2C3628]'
                    : 'text-gray-400'
                }`}
              >
                <Icon className={`w-6 h-6 mb-1 ${isActive ? 'text-[#2C3628]' : ''}`} />
                <span className={`text-xs font-medium ${isActive ? 'text-[#2C3628]' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
