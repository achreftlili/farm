import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Login({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    farm_name: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? `${API}/auth/login` : `${API}/auth/register`;
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await axios.post(endpoint, payload);
      const { access_token, user } = response.data;

      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      toast.success(isLogin ? 'مرحباً بعودتك!' : 'تم إنشاء الحساب بنجاح!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ ما');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="login-page"
      className="min-h-screen flex items-center justify-center bg-[#F7F6F2] relative overflow-hidden"
      dir="rtl"
    >
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1687320790250-c3d260d59bfe?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwyfHxmYXJtJTIwYWVyaWFsJTIwdmlldyUyMGNyb3BzfGVufDB8fHx8MTc2NTg0MjY1Nnww&ixlib=rb-4.1.0&q=85')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      
      <Card data-testid="auth-card" className="w-full max-w-md mx-4 p-8 bg-white rounded-2xl shadow-[0_8px_30px_-4px_rgba(44,54,40,0.12)] border border-gray-100 relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-[#2C3628] rounded-2xl flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-[#2C3628] mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {isLogin ? 'مرحباً بعودتك' : 'إنشاء حساب'}
          </h1>
          <p className="text-[#5A5A5A]">
            {isLogin ? 'سجل الدخول لإدارة مزرعتك' : 'ابدأ بتتبع مزرعتك اليوم'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <>
              <div data-testid="name-field">
                <Label htmlFor="name" className="text-[#2C3628] font-medium mb-2 block">
                  الاسم
                </Label>
                <Input
                  id="name"
                  data-testid="name-input"
                  type="text"
                  placeholder="أحمد محمد"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#D97757] focus:border-transparent outline-none transition-all"
                  required
                />
              </div>
              <div data-testid="farm-name-field">
                <Label htmlFor="farm_name" className="text-[#2C3628] font-medium mb-2 block">
                  اسم المزرعة
                </Label>
                <Input
                  id="farm_name"
                  data-testid="farm-name-input"
                  type="text"
                  placeholder="مزرعة الوادي الأخضر"
                  value={formData.farm_name}
                  onChange={(e) => setFormData({ ...formData, farm_name: e.target.value })}
                  className="bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#D97757] focus:border-transparent outline-none transition-all"
                  required
                />
              </div>
            </>
          )}
          
          <div data-testid="email-field">
            <Label htmlFor="email" className="text-[#2C3628] font-medium mb-2 block">
              البريد الإلكتروني
            </Label>
            <Input
              id="email"
              data-testid="email-input"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#D97757] focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          <div data-testid="password-field">
            <Label htmlFor="password" className="text-[#2C3628] font-medium mb-2 block">
              كلمة المرور
            </Label>
            <Input
              id="password"
              data-testid="password-input"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#D97757] focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          <Button
            data-testid="submit-button"
            type="submit"
            disabled={loading}
            className="w-full bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full px-8 py-6 font-medium transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'الرجاء الانتظار...' : isLogin ? 'تسجيل الدخول' : 'إنشاء حساب'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button
            data-testid="toggle-auth-mode"
            onClick={() => setIsLogin(!isLogin)}
            className="text-[#D97757] hover:text-[#c86647] font-medium transition-colors"
          >
            {isLogin ? 'ليس لديك حساب؟ سجل الآن' : 'لديك حساب؟ سجل الدخول'}
          </button>
        </div>
      </Card>
    </div>
  );
}
