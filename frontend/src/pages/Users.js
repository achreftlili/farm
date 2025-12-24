import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users as UsersIcon, Shield, Eye } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ROLE_BADGES = {
  owner: { color: 'bg-[#2C3628] text-white', icon: Shield },
  family: { color: 'bg-[#8CB369] text-white', icon: UsersIcon },
  investor: { color: 'bg-[#D97757] text-white', icon: Eye }
};

export default function Users({ user }) {
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsersList(response.data);
    } catch (error) {
      toast.error('فشل تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/users/invite`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تم دعوة المستخدم بنجاح');
      setDialogOpen(false);
      setFormData({ email: '', name: '', role: '' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل دعوة المستخدم');
    }
  };

  const getRolePermissions = (role) => {
    switch (role) {
      case 'owner':
        return 'صلاحيات كاملة لجميع الميزات';
      case 'family':
        return 'يمكنه إدارة الدخل والمصروفات والأنشطة';
      case 'investor':
        return 'عرض البيانات المالية فقط';
      default:
        return '';
    }
  };

  return (
    <div data-testid="users-page" className="space-y-6" dir="rtl">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#2C3628] mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
            أعضاء الفريق
          </h1>
          <p className="text-sm text-[#5A5A5A]">إدارة الوصول إلى بيانات المزرعة</p>
        </div>
        {['owner', 'family'].includes(user?.role) && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="invite-user-button" className="bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full px-6 py-3 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
                <Plus className="w-4 h-4 ml-2" />
                دعوة مستخدم
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="invite-user-dialog" className="bg-white" dir="rtl">
              <DialogHeader>
                <DialogTitle className="text-[#2C3628]" style={{ fontFamily: 'Outfit, sans-serif' }}>دعوة مستخدم جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">الاسم</Label>
                  <Input
                    id="name"
                    data-testid="user-name-input"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl"
                    placeholder="أدخل الاسم"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    data-testid="user-email-input"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-white border border-gray-200 rounded-xl"
                    placeholder="example@email.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="role">الدور</Label>
                  <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })} required>
                    <SelectTrigger data-testid="user-role-select" className="bg-white border border-gray-200 rounded-xl">
                      <SelectValue placeholder="اختر الدور" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="family">فرد من العائلة</SelectItem>
                      <SelectItem value="investor">مستثمر</SelectItem>
                    </SelectContent>
                  </Select>
                  {formData.role && (
                    <p className="text-xs text-[#5A5A5A] mt-2">{getRolePermissions(formData.role)}</p>
                  )}
                </div>
                <Button data-testid="submit-invite-button" type="submit" className="w-full bg-[#2C3628] hover:bg-[#1A2218] text-white rounded-full">
                  إرسال الدعوة
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-[#888888]">جاري التحميل...</div>
        ) : usersList.length === 0 ? (
          <Card className="col-span-full bg-white rounded-2xl p-12 text-center border border-gray-100">
            <p className="text-[#888888]">لا يوجد مستخدمين</p>
          </Card>
        ) : (
          usersList.map((farmUser) => {
            const RoleIcon = ROLE_BADGES[farmUser.role]?.icon || UsersIcon;
            return (
              <Card key={farmUser.id} data-testid={`user-card-${farmUser.id}`} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm card-hover">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-[#8CB369] rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4">
                    {farmUser.name.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-lg font-bold text-[#2C3628] mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    {farmUser.name}
                  </h3>
                  <p className="text-sm text-[#5A5A5A] mb-3">{farmUser.email}</p>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${ROLE_BADGES[farmUser.role]?.color || 'bg-gray-500 text-white'}`}>
                    <RoleIcon className="w-4 h-4" />
                    <span className="capitalize">{farmUser.role}</span>
                  </div>
                  <p className="text-xs text-[#888888] mt-3">{getRolePermissions(farmUser.role)}</p>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <Card className="bg-[#F7F6F2] rounded-2xl p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-[#2C3628] mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
          صلاحيات الأدوار
        </h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#2C3628] mt-0.5" />
            <div>
              <p className="font-medium text-[#2C3628]">المالك</p>
              <p className="text-sm text-[#5A5A5A]">صلاحيات كاملة لجميع الميزات بما فيها إدارة المستخدمين</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <UsersIcon className="w-5 h-5 text-[#8CB369] mt-0.5" />
            <div>
              <p className="font-medium text-[#2C3628]">فرد من العائلة</p>
              <p className="text-sm text-[#5A5A5A]">يمكنه إضافة/تعديل الدخل والمصروفات والأنشطة. يمكنه دعوة مستخدمين</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Eye className="w-5 h-5 text-[#D97757] mt-0.5" />
            <div>
              <p className="font-medium text-[#2C3628]">مستثمر</p>
              <p className="text-sm text-[#5A5A5A]">عرض البيانات المالية والأنشطة فقط</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
