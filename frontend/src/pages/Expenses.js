import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, Filter, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EXPENSE_CATEGORIES = ['بذور', 'سماد', 'معدات', 'عمالة', 'صيانة', 'مرافق', 'أعلاف', 'أخرى'];

export default function Expenses({ user }) {
  const [expensesList, setExpensesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      setLoading(true);
      const response = await axios.get(`${API}/expenses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let filteredData = response.data;
      
      // Apply client-side date filtering
      if (startDate || endDate) {
        filteredData = filteredData.filter(expense => {
          const expenseDate = new Date(expense.date);
          const start = startDate ? new Date(startDate) : null;
          const end = endDate ? new Date(endDate) : null;
          
          if (start && expenseDate < start) return false;
          if (end && expenseDate > end) return false;
          return true;
        });
      }
      
      setExpensesList(filteredData);
    } catch (error) {
      toast.error('فشل تحميل بيانات المصروفات');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/expenses`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تم إضافة المصروف بنجاح');
      setDialogOpen(false);
      setFormData({ category: '', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
      fetchExpenses();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل إضافة المصروف');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المصروف؟')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/expenses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تم حذف المصروف بنجاح');
      fetchExpenses();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل حذف المصروف');
    }
  };

  const totalExpenses = expensesList.reduce((sum, expense) => sum + expense.amount, 0);

  const handleApplyFilter = () => {
    fetchExpenses();
  };

  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
    fetchExpenses();
  };

  return (
    <div data-testid="expenses-page" className="space-y-6" dir="rtl">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#2C3628] mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
            المصروفات
          </h1>
          <p className="text-sm text-[#5A5A5A]">تتبع جميع تكاليف مزرعتك</p>
        </div>

        <Card className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-[#2C3628]" />
            <h3 className="text-sm font-medium text-[#2C3628]">تصفية حسب التاريخ</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-[#5A5A5A] mb-1">من تاريخ</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl h-10"
              />
            </div>
            <div>
              <Label className="text-xs text-[#5A5A5A] mb-1">إلى تاريخ</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl h-10"
              />
            </div>
            <div className="flex items-end gap-2">
              <Button
                onClick={handleApplyFilter}
                className="flex-1 bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-xl h-10"
              >
                تطبيق
              </Button>
              {(startDate || endDate) && (
                <Button
                  onClick={handleClearFilter}
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-xl border-gray-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </Card>

        {user?.role !== 'investor' && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-expense-button" className="w-full bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full px-6 py-4 shadow-lg text-lg">
                <Plus className="w-5 h-5 ml-2" />
                إضافة مصروف
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="add-expense-dialog" className="bg-white" dir="rtl">
              <DialogHeader>
                <DialogTitle className="text-[#2C3628] text-xl" style={{ fontFamily: 'Outfit, sans-serif' }}>إضافة مصروف جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="category" className="text-base">الفئة</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })} required>
                    <SelectTrigger data-testid="expense-category-select" className="bg-white border border-gray-200 rounded-xl h-12 text-base">
                      <SelectValue placeholder="اختر الفئة" />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="amount" className="text-base">المبلغ (د.ت)</Label>
                  <Input
                    id="amount"
                    data-testid="expense-amount-input"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl h-12 text-base"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-base">الوصف</Label>
                  <Input
                    id="description"
                    data-testid="expense-description-input"
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl h-12 text-base"
                    placeholder="وصف المصروف"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="date" className="text-base">التاريخ</Label>
                  <Input
                    id="date"
                    data-testid="expense-date-input"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl h-12 text-base"
                    required
                  />
                </div>
                <Button data-testid="submit-expense-button" type="submit" className="w-full bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full h-12 text-lg">
                  إضافة
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card data-testid="total-expenses-summary" className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <p className="text-sm text-[#5A5A5A] mb-1">إجمالي المصروفات</p>
        <h3 className="text-4xl font-bold text-[#D97757]" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {totalExpenses.toLocaleString()} د.ت
        </h3>
      </Card>

      <div data-testid="expenses-list" className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-[#888888]">جاري التحميل...</div>
        ) : expensesList.length === 0 ? (
          <Card className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <p className="text-[#888888]">لا توجد مصروفات بعد. ابدأ بإضافة أول مصروف!</p>
          </Card>
        ) : (
          expensesList.map((expense) => (
            <Card key={expense.id} data-testid={`expense-item-${expense.id}`} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-[#D97757]/10 text-[#D97757] rounded-full text-sm font-medium">
                      {expense.category}
                    </span>
                    <span className="text-sm text-[#888888]">{new Date(expense.date).toLocaleDateString('ar')}</span>
                  </div>
                  <p className="text-[#2C3628] font-medium mb-2 text-base">{expense.description}</p>
                  <p className="text-2xl font-bold text-[#D97757]" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    {expense.amount.toLocaleString()} د.ت
                  </p>
                </div>
                {user?.role !== 'investor' && (
                  <Button
                    data-testid={`delete-expense-${expense.id}`}
                    onClick={() => handleDelete(expense.id)}
                    variant="ghost"
                    size="icon"
                    className="text-[#D97757] hover:text-[#c86647] hover:bg-[#D97757]/10"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
