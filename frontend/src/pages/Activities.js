import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, Activity } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Activities({ user }) {
  const [activitiesList, setActivitiesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/activities`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActivitiesList(response.data);
    } catch (error) {
      toast.error('فشل تحميل الأنشطة');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/activities`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تم إضافة النشاط بنجاح');
      setDialogOpen(false);
      setFormData({ title: '', description: '', date: new Date().toISOString().split('T')[0] });
      fetchActivities();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل إضافة النشاط');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا النشاط؟')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/activities/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تم حذف النشاط بنجاح');
      fetchActivities();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل حذف النشاط');
    }
  };

  return (
    <div data-testid="activities-page" className="space-y-6" dir="rtl">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#2C3628] mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
            أنشطة المزرعة
          </h1>
          <p className="text-sm text-[#5A5A5A]">سجل وتتبع العمليات اليومية للمزرعة</p>
        </div>
        {user?.role !== 'investor' && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-activity-button" className="bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full px-6 py-3 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
                <Plus className="w-4 h-4 ml-2" />
                تسجيل نشاط
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="add-activity-dialog" className="bg-white" dir="rtl">
              <DialogHeader>
                <DialogTitle className="text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>تسجيل نشاط جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">العنوان</Label>
                  <Input
                    id="title"
                    data-testid="activity-title-input"
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl"
                    placeholder="مثال: زراعة الذرة في الحقل أ"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">الوصف</Label>
                  <Textarea
                    id="description"
                    data-testid="activity-description-input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl min-h-[100px]"
                    placeholder="أضف تفاصيل حول هذا النشاط..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="date">التاريخ</Label>
                  <Input
                    id="date"
                    data-testid="activity-date-input"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl"
                    required
                  />
                </div>
                <Button data-testid="submit-activity-button" type="submit" className="w-full bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full">
                  تسجيل النشاط
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div data-testid="activities-list" className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-[#888888]">جاري التحميل...</div>
        ) : activitiesList.length === 0 ? (
          <Card className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <Activity className="w-12 h-12 mx-auto mb-4 text-[#888888]" />
            <p className="text-[#888888]">لا توجد أنشطة مسجلة بعد. ابدأ بتتبع عمليات المزرعة!</p>
          </Card>
        ) : (
          activitiesList.map((activity) => (
            <Card key={activity.id} data-testid={`activity-item-${activity.id}`} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm card-hover">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#2C3628] rounded-xl flex items-center justify-center flex-shrink-0">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>
                        {activity.title}
                      </h3>
                      <p className="text-sm text-[#888888] mt-1">
                        {new Date(activity.date).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    {user?.role !== 'investor' && (
                      <Button
                        data-testid={`delete-activity-${activity.id}`}
                        onClick={() => handleDelete(activity.id)}
                        variant="ghost"
                        size="icon"
                        className="text-[#D97757] hover:text-[#c86647] hover:bg-[#D97757]/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  <p className="text-[#5A5A5A] leading-relaxed">{activity.description}</p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
