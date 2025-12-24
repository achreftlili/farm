import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TrendingUp, TrendingDown, DollarSign, Activity, Calendar, X } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('token');
      let url = `${API}/dashboard`;
      const params = [];
      if (startDate) params.push(`start_date=${startDate}`);
      if (endDate) params.push(`end_date=${endDate}`);
      if (params.length > 0) url += `?${params.join('&')}`;
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboard(response.data);
    } catch (error) {
      toast.error('فشل تحميل بيانات لوحة التحكم');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    setLoading(true);
    fetchDashboard();
  };

  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
    setLoading(true);
    setTimeout(() => {
      fetchDashboard();
    }, 100);
  };

  if (loading) {
    return <div data-testid="dashboard-loading" className="flex items-center justify-center h-96" dir="rtl">جاري التحميل...</div>;
  }

  const COLORS = ['#2C3628', '#8CB369', '#D97757', '#C8A882', '#5A5A5A'];

  return (
    <div data-testid="dashboard-page" className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-[#2C3628] mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
          لوحة التحكم
        </h1>
        <p className="text-sm text-[#5A5A5A]">نظرة عامة على الصحة المالية لمزرعتك</p>
      </div>

      {/* Date Filter */}
      <Card className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-[#2C3628]" />
          <h3 className="text-lg font-bold text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            تصفية حسب التاريخ
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="start-date" className="text-sm text-[#5A5A5A]">من تاريخ</Label>
            <Input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl h-11"
            />
          </div>
          <div>
            <Label htmlFor="end-date" className="text-sm text-[#5A5A5A]">إلى تاريخ</Label>
            <Input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl h-11"
            />
          </div>
          <div className="flex items-end gap-2">
            <Button
              onClick={handleFilter}
              className="bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-xl h-11 px-6"
            >
              تطبيق
            </Button>
            {(startDate || endDate) && (
              <Button
                onClick={handleClearFilter}
                variant="outline"
                className="border-[#D97757] text-[#D97757] hover:bg-[#D97757]/10 rounded-xl h-11 px-4"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card data-testid="total-income-card" className="stat-card bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-[#5A5A5A] mb-1">إجمالي الإيرادات</p>
              <h3 className="text-3xl font-bold text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {dashboard?.total_income?.toLocaleString() || 0} د.ت
              </h3>
            </div>
            <div className="w-12 h-12 bg-[#8CB369]/10 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[#8CB369]" />
            </div>
          </div>
        </Card>

        <Card data-testid="total-expenses-card" className="stat-card bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-[#5A5A5A] mb-1">إجمالي المصروفات</p>
              <h3 className="text-3xl font-bold text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {dashboard?.total_expenses?.toLocaleString() || 0} د.ت
              </h3>
            </div>
            <div className="w-12 h-12 bg-[#D97757]/10 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-[#D97757]" />
            </div>
          </div>
        </Card>

        <Card data-testid="net-profit-card" className="stat-card bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-[#5A5A5A] mb-1">صافي الربح</p>
              <h3 className={`text-3xl font-bold ${dashboard?.net_profit >= 0 ? 'text-[#8CB369]' : 'text-[#D97757]'}`} style={{ fontFamily: 'Outfit, sans-serif' }}>
                {dashboard?.net_profit?.toLocaleString() || 0} د.ت
              </h3>
            </div>
            <div className="w-12 h-12 bg-[#2C3628]/10 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-[#2C3628]" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="income-by-category-chart" className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-[#2C3628] mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>
            الإيرادات حسب الفئة
          </h3>
          {dashboard?.income_by_category?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dashboard.income_by_category}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {dashboard.income_by_category.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-[#888888]">
              لا توجد بيانات إيرادات بعد
            </div>
          )}
        </Card>

        <Card data-testid="expense-by-category-chart" className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-[#2C3628] mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>
            المصروفات حسب الفئة
          </h3>
          {dashboard?.expense_by_category?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboard.expense_by_category}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                <XAxis dataKey="category" stroke="#5A5A5A" />
                <YAxis stroke="#5A5A5A" />
                <Tooltip />
                <Bar dataKey="amount" fill="#D97757" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-[#888888]">
              لا توجد بيانات مصروفات بعد
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="recent-income-list" className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-[#2C3628] mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>
            آخر الإيرادات
          </h3>
          <div className="space-y-4">
            {dashboard?.recent_income?.length > 0 ? (
              dashboard.recent_income.map((income) => (
                <div key={income.id} className="flex items-center justify-between p-4 bg-[#F7F6F2] rounded-xl">
                  <div>
                    <p className="font-medium text-[#2C3628]">{income.category}</p>
                    <p className="text-sm text-[#5A5A5A]">{income.description}</p>
                    <p className="text-xs text-[#888888] mt-1">{new Date(income.date).toLocaleDateString('ar')}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-bold text-[#8CB369]">{income.amount.toLocaleString()} د.ت</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-[#888888] py-8">لا توجد إيرادات بعد</p>
            )}
          </div>
        </Card>

        <Card data-testid="recent-activities-list" className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-[#2C3628] mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>
            آخر الأنشطة
          </h3>
          <div className="space-y-4">
            {dashboard?.recent_activities?.length > 0 ? (
              dashboard.recent_activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-4 bg-[#F7F6F2] rounded-xl">
                  <div className="w-10 h-10 bg-[#2C3628] rounded-lg flex items-center justify-center flex-shrink-0">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-[#2C3628]">{activity.title}</p>
                    <p className="text-sm text-[#5A5A5A] mt-1">{activity.description}</p>
                    <p className="text-xs text-[#888888] mt-2">{new Date(activity.date).toLocaleDateString('ar')}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-[#888888] py-8">لم يتم تسجيل أنشطة بعد</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
