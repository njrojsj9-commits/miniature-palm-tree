import React, { useState, useEffect } from 'react';
import {
  Shield,
  User,
  Clock,
  FileText,
  Award,
  LogOut,
  LogIn,
  CheckCircle,
  XCircle,
  AlertTriangle,
  BarChart2,
  Send,
  Briefcase,
  List,
  Check,
  X,
} from 'lucide-react';

interface UserProfile {
  id: string;
  username: string;
  global_name?: string;
  avatar?: string;
  roles: string[];
  primaryRole: string;
  joinedAt: string;
}

const UPPER_ROLES = ['Owner', 'R | Co Owner', 'Founder', 'R | Co Founder'];
const ADMIN_MANAGEMENT_ROLES = [
  'مسؤول الادارة | RM',
  'نائب مسؤول الادارة | RM',
  'مشرف الادارة | RM',
  ...UPPER_ROLES,
];
const OVERSIGHT_ROLES = [
  'قسم الرقابة | RM',
  'مؤهل لدخول الرقابة | RM',
  'مسؤول قسم الرقابة | RM',
  'نائب مسؤول قسم الرقابة | RM',
  'مشرف قسم الرقابة | RM',
  ...UPPER_ROLES,
];
const OVERSIGHT_LEAD_ROLES = [
  'مسؤول قسم الرقابة | RM',
  'نائب مسؤول قسم الرقابة | RM',
  'مشرف قسم الرقابة | RM',
  ...UPPER_ROLES,
];
const CREATORS_MANAGER_ROLES = [
  'مسؤول صانع المحتوى | RM',
  'نائب مسؤول صانع المحتوى',
  ...UPPER_ROLES,
];

const CATEGORY_LABELS: Record<string, string> = {
  interaction: 'تفاعل',
  commitment: 'التزام',
  achievement: 'إنجاز',
  violation: 'مخالفة',
};

const INTERVIEW_RESULT_LABELS: Record<string, string> = {
  accepted: 'تم القبول',
  rejected: 'تم الرفض',
  pending: 'قيد الدراسة',
};

const DISCIPLINARY_LABELS: Record<string, string> = {
  assignment: 'تعيين رقابي',
  warning: 'إنذار',
  dismissal: 'فصل',
  promotion: 'ترقية',
};

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: any }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4" dir="rtl">
          <div className="bg-slate-900 border border-rose-500/30 rounded-3xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 bg-rose-500/20 rounded-2xl flex items-center justify-center mx-auto text-rose-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">حدث خطأ غير متوقع في العرض</h2>
            <p className="text-slate-400 text-sm">نعتذر عن هذا الخلل الفني. يمكنك إعادة تحميل الصفحة للمتابعة بسلاسة.</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-purple-600/30"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}

function MainApp() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Demo login modal state
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoRole, setDemoRole] = useState('1532855006393405592');
  const [demoName, setDemoName] = useState('مدير النظام');

  // Data states
  const [activeAttendance, setActiveAttendance] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [leaderboardSort, setLeaderboardSort] = useState<'points' | 'totalHours' | 'reportsCount' | 'servicesCount'>('points');
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [pointsRecords, setPointsRecords] = useState<any[]>([]);
  const [oversightReports, setOversightReports] = useState<any[]>([]);
  const [txRequests, setTxRequests] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [bans, setBans] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [compensations, setCompensations] = useState<any[]>([]);
  const [creators, setCreators] = useState<any[]>([]);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    if (user && !profileData) {
      setProfileData({
        profile: user,
        stats: { totalHours: 0, servicesCount: 0, reportsCount: 0, requestsCount: 0, totalPoints: 0 },
        pointsRecords: [],
        disciplinaryRecords: [],
        achievements: [],
        attendance: [],
        services: [],
        requests: [],
        reports: [],
      });
    }
  }, [user, profileData]);

  // Form states
  const [serviceForm, setServiceForm] = useState({ memberName: '', memberDiscordId: '', description: '', media: null as File | null });
  const [requestForm, setRequestForm] = useState({ type: 'complaint', title: '', details: '' });
  const [reportForm, setReportForm] = useState({ title: '', content: '', date: new Date().toISOString().split('T')[0] });
  const [pointForm, setPointForm] = useState({ targetUserId: '', points: 10, reason: '', category: 'achievement' });

  const [oversightForm, setOversightForm] = useState({
    handledCitizen: 'نعم',
    shiftSummary: '',
    issuedWarning: 'لا',
    warningReason: '',
    targetPersonName: '',
    targetPersonDiscordId: '',
    actionExplanation: '',
    photos: [] as File[],
  });
  const [assignForm, setAssignForm] = useState({ targetDiscordId: '', targetUsername: '', note: '' });
  const [disciplinaryForm, setDisciplinaryForm] = useState({ targetDiscordId: '', targetUsername: '', actionType: 'warning', reason: '' });
  const [txForm, setTxForm] = useState({ reason: '', personName: '', targetId: '' });
  const [txApprovalModal, setTxApprovalModal] = useState<{ txId: string; personName: string; targetId: string } | null>(null);
  const [txConfirmWord, setTxConfirmWord] = useState('');
  const [txProofFile, setTxProofFile] = useState<File | null>(null);

  const [interviewForm, setInterviewForm] = useState({ candidateName: '', candidateDiscordId: '', result: 'accepted', details: '', media: null as File | null });
  const [banForm, setBanForm] = useState({ personName: '', personDiscordId: '', reason: '', details: '', proof: null as File | null });
  const [transferForm, setTransferForm] = useState({ personName: '', personDiscordId: '', reason: '', details: '', media: null as File | null, video: null as File | null });
  const [compensationForm, setCompensationForm] = useState({ personName: '', personDiscordId: '', amount: '', reason: '', proof: null as File | null });
  const [creatorForm, setCreatorForm] = useState({ creatorName: '', age: '', discordUsername: '', discordId: '', accountName: '', platform: 'TikTok', followers: '', accountLink: '' });

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const fetchData = async (currentUser?: UserProfile) => {
    try {
      const targetUser = currentUser || user;
      if (!targetUser) return;

      const [
        attRes,
        lbRes,
        usersRes,
        srvRes,
        reqRes,
        repRes,
        ptsRes,
        intRes,
        banRes,
        trfRes,
        cmpRes,
        crtRes,
        profRes,
      ] = await Promise.all([
        fetch('/api/attendance/active'),
        fetch('/api/leaderboard'),
        fetch('/api/users'),
        fetch('/api/services'),
        fetch('/api/requests'),
        fetch('/api/reports'),
        fetch('/api/points'),
        fetch('/api/interviews'),
        fetch('/api/bans'),
        fetch('/api/transfers'),
        fetch('/api/compensations'),
        fetch('/api/creators'),
        fetch(`/api/users/${encodeURIComponent(targetUser.id)}/profile`),
      ]);

      if (attRes.ok) setActiveAttendance((await attRes.json()).active);
      if (lbRes.ok) setLeaderboard((await lbRes.json()).leaderboard);
      if (usersRes.ok) setAllUsers((await usersRes.json()).users);
      if (srvRes.ok) setServices((await srvRes.json()).services);
      if (reqRes.ok) setRequests((await reqRes.json()).requests);
      if (repRes.ok) setReports((await repRes.json()).reports);
      if (ptsRes.ok) setPointsRecords((await ptsRes.json()).points);
      if (intRes.ok) setInterviews((await intRes.json()).interviews);
      if (banRes.ok) setBans((await banRes.json()).bans);
      if (trfRes.ok) setTransfers((await trfRes.json()).transfers);
      if (cmpRes.ok) setCompensations((await cmpRes.json()).compensations);
      if (crtRes.ok) setCreators((await crtRes.json()).creators);
      if (profRes.ok) setProfileData(await profRes.json());

      if (OVERSIGHT_ROLES.includes(targetUser.primaryRole)) {
        const [ovRepRes, txRes] = await Promise.all([
          fetch('/api/oversight/reports'),
          fetch('/api/tx-requests'),
        ]);
        if (ovRepRes.ok) setOversightReports((await ovRepRes.json()).reports);
        if (txRes.ok) setTxRequests((await txRes.json()).txRequests);
      } else {
        setOversightReports([]);
        setTxRequests([]);
      }

      if (UPPER_ROLES.includes(targetUser.primaryRole)) {
        const logsRes = await fetch('/api/logs');
        if (logsRes.ok) setLogs((await logsRes.json()).logs);
      } else {
        setLogs([]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        await fetchData(data.user);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      let errText = 'حدث خطأ أثناء تسجيل الدخول عبر Discord';
      if (err === 'token_failed') errText = 'فشل التحقق من رمز المصادقة (Token). تأكد من صحة Client Secret و Redirect URI في إعدادات ديسكورد';
      if (err === 'auth_exception') errText = 'حدث استثناء أثناء الاتصال بخوادم Discord';
      if (err === 'no_code') errText = 'لم يتم استقبال رمز التوثيق (code) من Discord';
      showNotification('error', errText);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    fetchSession();
  }, []);

  const handleDemoLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleKey: demoRole, username: demoName }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setShowDemoModal(false);
        await fetchData(data.user);
        showNotification('success', 'تم تسجيل الدخول بنجاح');
      }
    } catch {
      showNotification('error', 'فشل تسجيل الدخول');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setProfileData(null);
    setLogs([]);
    setActiveTab('dashboard');
    showNotification('success', 'تم تسجيل الخروج بنجاح');
  };

  const startAttendance = async () => {
    try {
      const res = await fetch('/api/attendance/start', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setActiveAttendance(data.attendance);
        showNotification('success', 'تم بدء الدوام بنجاح');
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ أثناء بدء الدوام');
    }
  };

  const endAttendance = async () => {
    try {
      const res = await fetch('/api/attendance/end', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setActiveAttendance(null);
        showNotification('success', `تم إنهاء الدوام بنجاح (المدة: ${data.attendance.durationMinutes} دقيقة)`);
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ أثناء إنهاء الدوام');
    }
  };

  const submitService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.media) {
      showNotification('error', 'إرفاق صورة أو ملف إثبات الخدمة إجباري');
      return;
    }
    const formData = new FormData();
    formData.append('memberName', serviceForm.memberName);
    formData.append('memberDiscordId', serviceForm.memberDiscordId);
    formData.append('description', serviceForm.description);
    formData.append('media', serviceForm.media);

    try {
      const res = await fetch('/api/services', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم إرسال خدمة العضو بنجاح');
        setServiceForm({ memberName: '', memberDiscordId: '', description: '', media: null });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تقديم الطلب الإداري بنجاح');
        setRequestForm({ type: 'complaint', title: '', details: '' });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const updateRequestStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showNotification('success', 'تم تحديث حالة الطلب');
        await fetchData();
      } else {
        const d = await res.json();
        showNotification('error', d.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم إرسال التقرير الشامل بنجاح');
        setReportForm({ title: '', content: '', date: new Date().toISOString().split('T')[0] });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitPoint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pointForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تسجيل النقاط بنجاح');
        setPointForm({ targetUserId: '', points: 10, reason: '', category: 'achievement' });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitOversightReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (oversightForm.photos.length === 0) {
      showNotification('error', 'يجب رفع صورة واحدة على الأقل مع التقرير الرقابي');
      return;
    }

    const formData = new FormData();
    formData.append('handledCitizen', oversightForm.handledCitizen);
    formData.append('shiftSummary', oversightForm.shiftSummary);
    formData.append('issuedWarning', oversightForm.issuedWarning);
    formData.append('warningReason', oversightForm.warningReason);
    formData.append('targetPersonName', oversightForm.targetPersonName);
    formData.append('targetPersonDiscordId', oversightForm.targetPersonDiscordId);
    formData.append('actionExplanation', oversightForm.actionExplanation);
    oversightForm.photos.forEach((file) => formData.append('photos', file));

    try {
      const res = await fetch('/api/oversight/reports', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم إرسال التقرير الرقابي بنجاح');
        setOversightForm({
          handledCitizen: 'نعم',
          shiftSummary: '',
          issuedWarning: 'لا',
          warningReason: '',
          targetPersonName: '',
          targetPersonDiscordId: '',
          actionExplanation: '',
          photos: [],
        });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ أثناء إرسال التقرير الرقابي');
    }
  };

  const submitAssignInspector = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/oversight/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assignForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تعيين الرقابي وتسجيل الإشعار في اللوقات');
        setAssignForm({ targetDiscordId: '', targetUsername: '', note: '' });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitDisciplinaryAction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/oversight/disciplinary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(disciplinaryForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تسجيل القرار التأديبي بنجاح');
        setDisciplinaryForm({ targetDiscordId: '', targetUsername: '', actionType: 'warning', reason: '' });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitTxRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tx-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم رفع طلب TX بنجاح وهو بانتظار اعتماد قيادة الرقابة');
        setTxForm({ reason: '', personName: '', targetId: '' });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ أثناء رفع طلب TX');
    }
  };

  const confirmTxApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txApprovalModal) return;

    if (txConfirmWord.trim() !== 'تم') {
      showNotification('error', 'يجب كتابة كلمة "تم" للمتابعة');
      return;
    }
    if (!txProofFile) {
      showNotification('error', 'يجب إرفاق صورة إثبات تسليم الـ TX');
      return;
    }

    const formData = new FormData();
    formData.append('confirmationText', txConfirmWord.trim());
    formData.append('proof', txProofFile);

    try {
      const res = await fetch(`/api/tx-requests/${encodeURIComponent(txApprovalModal.txId)}/approve`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم اعتماد طلب TX وتسجيله في اللوقات');
        setTxApprovalModal(null);
        setTxConfirmWord('');
        setTxProofFile(null);
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ أثناء اعتماد طلب TX');
    }
  };

  const submitInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewForm.media) {
      showNotification('error', 'إرفاق صور أو فيديو المقابلة إجباري');
      return;
    }
    const formData = new FormData();
    formData.append('candidateName', interviewForm.candidateName);
    formData.append('candidateDiscordId', interviewForm.candidateDiscordId);
    formData.append('result', interviewForm.result);
    formData.append('details', interviewForm.details);
    formData.append('media', interviewForm.media);

    try {
      const res = await fetch('/api/interviews', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم حفظ المقابلة بنجاح');
        setInterviewForm({ candidateName: '', candidateDiscordId: '', result: 'accepted', details: '', media: null });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banForm.proof) {
      showNotification('error', 'إرفاق صورة إثبات الباند إجباري');
      return;
    }
    const formData = new FormData();
    formData.append('personName', banForm.personName);
    formData.append('personDiscordId', banForm.personDiscordId);
    formData.append('reason', banForm.reason);
    formData.append('details', banForm.details);
    formData.append('proof', banForm.proof);

    try {
      const res = await fetch('/api/bans', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تسجيل الباند بنجاح');
        setBanForm({ personName: '', personDiscordId: '', reason: '', details: '', proof: null });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.media || !transferForm.video) {
      showNotification('error', 'إرفاق الصور/الملفات وفيديو المقابلة إجباري');
      return;
    }
    const formData = new FormData();
    formData.append('personName', transferForm.personName);
    formData.append('personDiscordId', transferForm.personDiscordId);
    formData.append('reason', transferForm.reason);
    formData.append('details', transferForm.details);
    formData.append('media', transferForm.media);
    formData.append('video', transferForm.video);

    try {
      const res = await fetch('/api/transfers', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تسجيل النقل بنجاح');
        setTransferForm({ personName: '', personDiscordId: '', reason: '', details: '', media: null, video: null });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitCompensation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compensationForm.proof) {
      showNotification('error', 'إرفاق صور إثبات التعويض إجباري');
      return;
    }
    const formData = new FormData();
    formData.append('personName', compensationForm.personName);
    formData.append('personDiscordId', compensationForm.personDiscordId);
    formData.append('amount', compensationForm.amount);
    formData.append('reason', compensationForm.reason);
    formData.append('proof', compensationForm.proof);

    try {
      const res = await fetch('/api/compensations', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تسجيل التعويض بنجاح');
        setCompensationForm({ personName: '', personDiscordId: '', amount: '', reason: '', proof: null });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const submitCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/creators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creatorForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('success', 'تم تقديم طلب صانع المحتوى بنجاح');
        setCreatorForm({ creatorName: '', age: '', discordUsername: '', discordId: '', accountName: '', platform: 'TikTok', followers: '', accountLink: '' });
        await fetchData();
      } else {
        showNotification('error', data.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  const updateCreatorStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/creators/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showNotification('success', 'تم تحديث حالة صانع المحتوى');
        await fetchData();
      } else {
        const d = await res.json();
        showNotification('error', d.error);
      }
    } catch {
      showNotification('error', 'حدث خطأ');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-purple-400" dir="rtl">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="font-semibold text-lg">جاري تحميل منصة ريسبكت ماستر...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden" dir="rtl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-950/80 to-slate-950 pointer-events-none"></div>

        <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-8 shadow-2xl relative z-10 text-center space-y-6">
          <div className="w-20 h-20 bg-purple-600/20 border border-purple-500/50 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-purple-600/20">
            <Shield className="w-10 h-10 text-purple-400" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-black text-white tracking-wider">ريسبكت ماستر</h1>
            <p className="text-purple-300 text-sm font-medium">Respect Master Management Platform</p>
          </div>

          <div className="pt-4 space-y-3">
            <a
              href="/api/auth/discord"
              className="w-full flex items-center justify-center gap-3 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-3.5 px-6 rounded-xl transition duration-200 shadow-lg shadow-[#5865F2]/30"
            >
              <LogIn className="w-5 h-5" />
              <span>تسجيل الدخول عبر Discord</span>
            </a>

            <button
              onClick={() => setShowDemoModal(true)}
              className="w-full flex items-center justify-center gap-2 bg-purple-900/40 hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 font-semibold py-3 px-6 rounded-xl transition duration-200"
            >
              <User className="w-5 h-5" />
              <span>تسجيل تجريبي سريع (اختبار الصلاحيات)</span>
            </button>
          </div>
        </div>

        {showDemoModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-purple-500/40 rounded-2xl max-w-md w-full p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">تسجيل دخول تجريبي</h3>
                <button onClick={() => setShowDemoModal(false)} className="text-slate-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleDemoLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">اسم المشرف</label>
                  <input
                    type="text"
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">اختر الرتبة والصلاحية</label>
                  <select
                    value={demoRole}
                    onChange={(e) => setDemoRole(e.target.value)}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="1532855006393405592">Owner (صلاحيات كاملة + لوقات)</option>
                    <option value="1556264729817915422">R | Co Owner (صلاحيات كاملة + لوقات)</option>
                    <option value="1532855015889305734">Founder (إدارة عليا + نقاط)</option>
                    <option value="1532855017646592131">R | Co Founder (إدارة عليا + نقاط)</option>
                    <option value="1532855031131406556">مسؤول الادارة | RM (إدارة الإدارة + تقارير + نقاط)</option>
                    <option value="1532855033446535348">نائب مسؤول الادارة | RM (إدارة الإدارة + تقارير + نقاط)</option>
                    <option value="1532855036386738417">مشرف الادارة | RM (إدارة الإدارة + تقارير + نقاط)</option>
                    <option value="1532855055399780393">R | Admin Management (إدارة وسطى)</option>
                    <option value="1532855065927483432">R | Super Admin (إدارة صغرى)</option>
                    <option value="1532855021690159276">R | TEAM 1 (الفريق الأول)</option>
                    <option value="1532855108801531996">مسؤول قسم الرقابة | RM</option>
                    <option value="1532855114216509622">قسم الرقابة | RM</option>
                    <option value="1532855264238108882">مسؤول المقابلات الادارية</option>
                    <option value="1532855154489950269">Ban Team (فريق الباند)</option>
                    <option value="1532855147087265902">مسوؤل النقل | RM</option>
                    <option value="1532855124936884274">مسؤول التعويض | RM</option>
                    <option value="1532855166288793670">مسؤول صانع المحتوى | RM</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl transition duration-200 shadow-lg shadow-purple-600/30"
                >
                  دخول فوري
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  const isUpperManagement = UPPER_ROLES.includes(user.primaryRole);
  const isAdminManagement = ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole);
  const isOversightMember = OVERSIGHT_ROLES.includes(user.primaryRole);
  const isOversightLead = OVERSIGHT_LEAD_ROLES.includes(user.primaryRole);
  const isContentManager = CREATORS_MANAGER_ROLES.includes(user.primaryRole);

  const sortedLeaderboard = [...leaderboard].sort((a, b) => (b[leaderboardSort] || 0) - (a[leaderboardSort] || 0));

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-100" dir="rtl">
      {message && (
        <div
          className={`fixed top-6 left-6 z-50 px-6 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border backdrop-blur-md ${
            message.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/95 border-rose-500/50 text-rose-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-400" />
          ) : (
            <XCircle className="w-5 h-5 text-rose-400" />
          )}
          <span className="font-bold">{message.text}</span>
        </div>
      )}

      {/* Mobile Header Bar */}
      <div className="md:hidden bg-slate-900 border-b border-purple-500/25 p-4 flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-purple-600/30 border border-purple-500/50 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-purple-400" />
          </div>
          <span className="font-black text-white">ريسبكت ماستر</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-purple-950/50 border border-purple-500/30 rounded-xl text-purple-300"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <List className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:relative inset-y-0 right-0 z-40 w-72 bg-slate-950 border-l border-purple-500/20 flex flex-col transition-transform duration-300 transform ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-purple-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600/30 border border-purple-500/50 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h2 className="font-black text-lg text-white">ريسبكت ماستر</h2>
              <p className="text-xs text-purple-400 font-medium">Respect Master</p>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'dashboard' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            <span>الرئيسية</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('profile');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'profile' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <User className="w-5 h-5" />
            <span>الملف الشخصي المستقل</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('attendance');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'attendance' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span>تسجيل الدوام (حضور وانصراف)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('service');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'service' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>خدمة عضو</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('requests');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'requests' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span>الطلبات الإدارية</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('admin_management');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'admin_management' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Shield className="w-5 h-5" />
            <span>إدارة الإدارة والتقارير</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('points');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'points' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>نظام النقاط</span>
          </button>

          {isOversightMember && (
            <button
              onClick={() => {
                setActiveTab('oversight');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
                activeTab === 'oversight' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Shield className="w-5 h-5" />
              <span>قسم الرقابة ونظام TX</span>
            </button>
          )}

          <button
            onClick={() => {
              setActiveTab('leaderboard');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
              activeTab === 'leaderboard' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>لوحة الإنجازات</span>
          </button>

          {isUpperManagement && (
            <button
              onClick={() => {
                setActiveTab('logs');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${
                activeTab === 'logs' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <List className="w-5 h-5" />
              <span>سجل اللوقات الشامل</span>
            </button>
          )}

          <div className="pt-2 pb-1 px-4 text-xs font-bold text-purple-400 tracking-wider">الأقسام التخصصية</div>

          <button
            onClick={() => {
              setActiveTab('interviews');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === 'interviews' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>المقابلات الإدارية</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('bans');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === 'bans' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>فريق الباند</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('transfers');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === 'transfers' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>قسم النقل</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('compensations');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === 'compensations' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>قسم التعويض</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('creators');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeTab === 'creators' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>صناع المحتوى</span>
          </button>
        </nav>

        <div className="p-4 border-t border-purple-500/20 space-y-3">
          <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-2xl border border-purple-500/20">
            <img src={user.avatar} alt="" className="w-10 h-10 rounded-xl object-cover border border-purple-500/40" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{user.global_name || user.username}</p>
              <p className="text-xs text-purple-400 truncate">{user.primaryRole}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 font-semibold py-2.5 px-4 rounded-xl transition text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl">
              <h1 className="text-2xl md:text-3xl font-black text-white">مرحباً بك في ريسبكت ماستر</h1>
              <p className="text-purple-300 mt-1 text-sm font-semibold">
                الحساب النشط: {user.username} ({user.primaryRole})
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                <Clock className="w-8 h-8 text-purple-400 mx-auto" />
                <h4 className="text-slate-400 text-sm font-semibold">إجمالي ساعات الدوام</h4>
                <p className="text-3xl font-black text-white">{profileData?.stats?.totalHours || 0} س</p>
              </div>

              <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                <FileText className="w-8 h-8 text-purple-400 mx-auto" />
                <h4 className="text-slate-400 text-sm font-semibold">خدمات الأعضاء</h4>
                <p className="text-3xl font-black text-white">{profileData?.stats?.servicesCount || 0}</p>
              </div>

              <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                <Award className="w-8 h-8 text-purple-400 mx-auto" />
                <h4 className="text-slate-400 text-sm font-semibold">إجمالي النقاط</h4>
                <p className="text-3xl font-black text-emerald-400">{profileData?.stats?.totalPoints || 0}</p>
              </div>

              <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                <BarChart2 className="w-8 h-8 text-purple-400 mx-auto" />
                <h4 className="text-slate-400 text-sm font-semibold">التقارير المقدمة</h4>
                <p className="text-3xl font-black text-white">{profileData?.stats?.reportsCount || 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Tab (Account Isolation) */}
        {activeTab === 'profile' && (
          <div className="space-y-8">
            {profileData && profileData.profile ? (
              <>
                <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center gap-6">
                  <img src={profileData.profile.avatar} alt="" className="w-24 h-24 rounded-2xl object-cover border-2 border-purple-500 shadow-xl" />
                  <div className="space-y-2 text-center md:text-right">
                    <h2 className="text-3xl font-black text-white">{profileData.profile.global_name || profileData.profile.username}</h2>
                    <p className="text-purple-400 font-bold">{profileData.profile.primaryRole}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-400 justify-center md:justify-start pt-2">
                      <span>يوزر Discord: <strong className="text-white">{profileData.profile.username}</strong></span>
                      <span>معرف Discord: <strong className="text-white">{profileData.profile.id}</strong></span>
                      <span>تاريخ الانضمام: <strong className="text-white">{new Date(profileData.profile.joinedAt).toLocaleDateString('ar-SA')}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                    <Clock className="w-8 h-8 text-purple-400 mx-auto" />
                    <h4 className="text-slate-400 text-sm font-semibold">إجمالي ساعات الدوام</h4>
                    <p className="text-3xl font-black text-white">{profileData?.stats?.totalHours || 0} س</p>
                  </div>

                  <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                    <FileText className="w-8 h-8 text-purple-400 mx-auto" />
                    <h4 className="text-slate-400 text-sm font-semibold">خدمات الأعضاء</h4>
                    <p className="text-3xl font-black text-white">{profileData?.stats?.servicesCount || 0}</p>
                  </div>

                  <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                    <Award className="w-8 h-8 text-purple-400 mx-auto" />
                    <h4 className="text-slate-400 text-sm font-semibold">إجمالي النقاط</h4>
                    <p className="text-3xl font-black text-emerald-400">{profileData?.stats?.totalPoints || 0}</p>
                  </div>

                  <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 text-center space-y-2">
                    <BarChart2 className="w-8 h-8 text-purple-400 mx-auto" />
                    <h4 className="text-slate-400 text-sm font-semibold">التقارير المقدمة</h4>
                    <p className="text-3xl font-black text-white">{profileData?.stats?.reportsCount || 0}</p>
                  </div>
                </div>

                {/* Disciplinary & Promotions Log */}
                <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white">سجل الترقيات والإنذارات والإجراءات</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                          <th className="py-3 px-4">نوع الإجراء</th>
                          <th className="py-3 px-4">التفاصيل / السبب</th>
                          <th className="py-3 px-4">المسؤول</th>
                          <th className="py-3 px-4">التاريخ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-500/10 text-sm">
                        {(profileData?.disciplinaryRecords || []).map((d: any) => (
                          <tr key={d.id} className="hover:bg-purple-950/20">
                            <td className="py-3 px-4 font-bold text-purple-300">{DISCIPLINARY_LABELS[d.type] || d.type}</td>
                            <td className="py-3 px-4 text-white">{d.reason}</td>
                            <td className="py-3 px-4 text-slate-300">{d.issuerUsername}</td>
                            <td className="py-3 px-4 text-slate-400">{new Date(d.createdAt).toLocaleString('ar-SA')}</td>
                          </tr>
                        ))}
                        {(!profileData?.disciplinaryRecords || profileData.disciplinaryRecords.length === 0) && (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-slate-400">لا توجد ترقيات أو إنذارات مسجلة</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Achievements & Points History */}
                <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white">سجل الإنجازات والنقاط والمخالفات</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                          <th className="py-3 px-4">التصنيف</th>
                          <th className="py-3 px-4">النقاط</th>
                          <th className="py-3 px-4">السبب</th>
                          <th className="py-3 px-4">المسؤول</th>
                          <th className="py-3 px-4">التاريخ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-500/10 text-sm">
                        {(profileData?.pointsRecords || []).map((p: any) => (
                          <tr key={p.id} className="hover:bg-purple-950/20">
                            <td className="py-3 px-4 font-semibold text-purple-300">{CATEGORY_LABELS[p.category] || p.category}</td>
                            <td className={`py-3 px-4 font-black ${p.points >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {p.points >= 0 ? `+${p.points}` : p.points}
                            </td>
                            <td className="py-3 px-4 text-white">{p.reason}</td>
                            <td className="py-3 px-4 text-slate-300">{p.issuerUsername}</td>
                            <td className="py-3 px-4 text-slate-400">{new Date(p.createdAt).toLocaleString('ar-SA')}</td>
                          </tr>
                        ))}
                        {(!profileData?.pointsRecords || profileData.pointsRecords.length === 0) && (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-slate-400">لا توجد سجلات نقاط أو إنجازات حتى الآن</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-purple-400 font-semibold">جاري تحميل الملف الشخصي...</div>
            )}
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl text-center space-y-6 max-w-xl mx-auto">
              <div className="w-20 h-20 bg-purple-600/20 border border-purple-500/50 rounded-2xl flex items-center justify-center mx-auto">
                <Clock className="w-10 h-10 text-purple-400" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">تسجيل الدوام والإنصراف</h2>
                <p className="text-slate-400 text-sm mt-1">قم ببدء الدوام عند بدء العمل لتوثيق الساعات تلقائياً</p>
              </div>

              <div className="p-6 bg-slate-950 border border-purple-500/20 rounded-2xl">
                {activeAttendance ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold">
                      <span className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></span>
                      <span>الدوام مفعل منذ: {new Date(activeAttendance.startTime).toLocaleTimeString('ar-SA')}</span>
                    </div>
                    <button
                      onClick={endAttendance}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-rose-600/30"
                    >
                      إنهاء الدوام
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-slate-400 text-sm">لا توجد جلسة عمل نشطة حالياً</p>
                    <button
                      onClick={startAttendance}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-600/30"
                    >
                      بدء الدوام الجديد
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Service Tab */}
        {activeTab === 'service' && (
          <div className="space-y-8 max-w-2xl mx-auto">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6">
              <div className="flex items-center gap-3 border-b border-purple-500/20 pb-4">
                <FileText className="w-7 h-7 text-purple-400" />
                <h2 className="text-2xl font-black text-white">خدمة عضو (جميع الحقول إجبارية)</h2>
              </div>

              <form onSubmit={submitService} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">اسم العضو</label>
                  <input
                    type="text"
                    value={serviceForm.memberName}
                    onChange={(e) => setServiceForm({ ...serviceForm, memberName: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord العضو</label>
                  <input
                    type="text"
                    value={serviceForm.memberDiscordId}
                    onChange={(e) => setServiceForm({ ...serviceForm, memberDiscordId: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">شرح الخدمة بالتفصيل</label>
                  <textarea
                    rows={4}
                    value={serviceForm.description}
                    onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">إرفاق صور / فيديو / ملفات (إجباري)</label>
                  <input
                    type="file"
                    onChange={(e) => setServiceForm({ ...serviceForm, media: e.target.files ? e.target.files[0] : null })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300 file:ml-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  <span>إرسال خدمة العضو</span>
                </button>
              </form>
            </div>

            {services.length > 0 && (
              <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-xl font-bold text-white">سجل خدمات الأعضاء</h3>
                <div className="space-y-3">
                  {services.map((s: any) => (
                    <div key={s.id} className="p-4 bg-slate-950 border border-purple-500/20 rounded-2xl space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold text-white">{s.memberName} ({s.memberDiscordId})</span>
                        <span className="text-xs text-purple-400">{s.username}</span>
                      </div>
                      <p className="text-sm text-slate-300">{s.description}</p>
                      {s.mediaUrl && (
                        <a href={s.mediaUrl} target="_blank" rel="noreferrer" className="text-xs text-purple-400 underline inline-block pt-1">
                          عرض المرفق
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6">
              <h2 className="text-2xl font-black text-white">تقديم طلب إداري جديد (جميع الحقول إجبارية)</h2>
              <form onSubmit={submitRequest} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">نوع الطلب</label>
                    <select
                      value={requestForm.type}
                      onChange={(e) => setRequestForm({ ...requestForm, type: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      required
                    >
                      <option value="complaint">شكوى على إداري</option>
                      <option value="promotion">تظلم ترقية</option>
                      <option value="leave">طلب إجازة</option>
                      <option value="resignation">طلب استقالة</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">عنوان الطلب</label>
                    <input
                      type="text"
                      value={requestForm.title}
                      onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">تفاصيل الطلب</label>
                  <textarea
                    rows={3}
                    value={requestForm.details}
                    onChange={(e) => setRequestForm({ ...requestForm, details: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg shadow-purple-600/30"
                >
                  إرسال الطلب
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">الطلبات الإدارية المسجلة</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">المقدم</th>
                      <th className="py-3 px-4">النوع</th>
                      <th className="py-3 px-4">العنوان</th>
                      <th className="py-3 px-4">التفاصيل</th>
                      <th className="py-3 px-4">الحالة</th>
                      {isAdminManagement && <th className="py-3 px-4">الإجراء</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {requests.map((r: any) => (
                      <tr key={r.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{r.username}</td>
                        <td className="py-3 px-4 text-purple-300">{r.type}</td>
                        <td className="py-3 px-4 font-semibold text-white">{r.title}</td>
                        <td className="py-3 px-4 text-slate-300">{r.details}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              r.status === 'approved'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                                : r.status === 'rejected'
                                  ? 'bg-rose-950 text-rose-400 border border-rose-500/40'
                                  : 'bg-amber-950 text-amber-400 border border-amber-500/40'
                            }`}
                          >
                            {r.status === 'approved' ? 'مقبول' : r.status === 'rejected' ? 'مرفوض' : 'قيد المعالجة'}
                          </span>
                        </td>
                        {isAdminManagement && (
                          <td className="py-3 px-4 flex items-center gap-2">
                            <button
                              onClick={() => updateRequestStatus(r.id, 'approved')}
                              className="p-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg transition"
                              title="قبول"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => updateRequestStatus(r.id, 'rejected')}
                              className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition"
                              title="رفض"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Admin Management & Reports Tab */}
        {activeTab === 'admin_management' && (
          <div className="space-y-8">
            {isAdminManagement ? (
              <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6">
                <h2 className="text-2xl font-black text-white">إدارة الإدارة: تسجيل تقرير شامل</h2>
                <form onSubmit={submitReport} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">عنوان التقرير</label>
                      <input
                        type="text"
                        value={reportForm.title}
                        onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">التاريخ</label>
                      <input
                        type="date"
                        value={reportForm.date}
                        onChange={(e) => setReportForm({ ...reportForm, date: e.target.value })}
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">محتوى التقرير والأحداث المهمة أثناء الدوام</label>
                    <textarea
                      rows={5}
                      value={reportForm.content}
                      onChange={(e) => setReportForm({ ...reportForm, content: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>

                  <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition">
                    إرسال التقرير الشامل
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-8 bg-slate-900 border border-purple-500/30 rounded-3xl text-center text-slate-400">
                هذا القسم مخصص لإدارة الإدارة (مسؤول الإدارة ونوابه والمشرفين).
              </div>
            )}

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">التقارير الإدارية الشاملة</h3>
              <div className="space-y-4">
                {reports.map((r: any) => (
                  <div key={r.id} className="p-5 bg-slate-950 border border-purple-500/20 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-lg text-white">{r.title}</h4>
                      <span className="text-xs text-purple-400 font-semibold">{r.date}</span>
                    </div>
                    <p className="text-slate-300 text-sm whitespace-pre-wrap">{r.content}</p>
                    <div className="text-xs text-slate-500 pt-2 border-t border-purple-500/10 flex justify-between">
                      <span>الكاتب: {r.username} ({r.role})</span>
                      <span>{new Date(r.createdAt).toLocaleString('ar-SA')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Points System Tab */}
        {activeTab === 'points' && (
          <div className="space-y-8">
            {isAdminManagement ? (
              <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6">
                <h2 className="text-2xl font-black text-white">نظام النقاط الاحترافي (إضافة أو خصم)</h2>
                <form onSubmit={submitPoint} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">اختر الإداري</label>
                      <select
                        value={pointForm.targetUserId}
                        onChange={(e) => setPointForm({ ...pointForm, targetUserId: e.target.value })}
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      >
                        <option value="">-- اختر الإداري --</option>
                        {allUsers.map((u: any) => (
                          <option key={u.id} value={u.id}>
                            {u.username} ({u.primaryRole})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">عدد النقاط (+ أو -)</label>
                      <input
                        type="number"
                        value={pointForm.points}
                        onChange={(e) => setPointForm({ ...pointForm, points: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">التصنيف</label>
                      <select
                        value={pointForm.category}
                        onChange={(e) => setPointForm({ ...pointForm, category: e.target.value })}
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                        required
                      >
                        <option value="interaction">تفاعل</option>
                        <option value="commitment">التزام</option>
                        <option value="achievement">إنجاز</option>
                        <option value="violation">مخالفة</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">السبب الإجباري</label>
                    <input
                      type="text"
                      value={pointForm.reason}
                      onChange={(e) => setPointForm({ ...pointForm, reason: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>

                  <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition">
                    حفظ وتحديث النقاط
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-8 bg-slate-900 border border-purple-500/30 rounded-3xl text-center text-slate-400">
                صلاحيات رصد النقاط محصورة لإدارة الإدارة والإدارة العليا.
              </div>
            )}

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">سجل رصد النقاط الشامل</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الإداري المستهدف</th>
                      <th className="py-3 px-4">النقاط</th>
                      <th className="py-3 px-4">التصنيف</th>
                      <th className="py-3 px-4">السبب</th>
                      <th className="py-3 px-4">المسؤول</th>
                      <th className="py-3 px-4">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {pointsRecords.map((p: any) => (
                      <tr key={p.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{p.targetUsername}</td>
                        <td className={`py-3 px-4 font-black ${p.points >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {p.points >= 0 ? `+${p.points}` : p.points}
                        </td>
                        <td className="py-3 px-4 text-purple-300">{CATEGORY_LABELS[p.category] || p.category}</td>
                        <td className="py-3 px-4 text-slate-300">{p.reason}</td>
                        <td className="py-3 px-4 text-slate-300">{p.issuerUsername}</td>
                        <td className="py-3 px-4 text-slate-400">{new Date(p.createdAt).toLocaleString('ar-SA')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Oversight Department & TX System */}
        {activeTab === 'oversight' && isOversightMember && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6">
              <h2 className="text-2xl font-black text-white">تقديم تقرير رقابي (جميع الحقول إجبارية)</h2>
              <form onSubmit={submitOversightReport} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">هل تعامل مع مواطن؟</label>
                    <select
                      value={oversightForm.handledCitizen}
                      onChange={(e) => setOversightForm({ ...oversightForm, handledCitizen: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    >
                      <option value="نعم">نعم</option>
                      <option value="لا">لا</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">هل وجه إنذاراً؟</label>
                    <select
                      value={oversightForm.issuedWarning}
                      onChange={(e) => setOversightForm({ ...oversightForm, issuedWarning: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    >
                      <option value="لا">لا</option>
                      <option value="نعم">نعم</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">اسم الشخص</label>
                    <input
                      type="text"
                      value={oversightForm.targetPersonName}
                      onChange={(e) => setOversightForm({ ...oversightForm, targetPersonName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord</label>
                    <input
                      type="text"
                      value={oversightForm.targetPersonDiscordId}
                      onChange={(e) => setOversightForm({ ...oversightForm, targetPersonDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">سبب الإنذار</label>
                  <input
                    type="text"
                    value={oversightForm.warningReason}
                    onChange={(e) => setOversightForm({ ...oversightForm, warningReason: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">ماذا حدث أثناء الدوام؟</label>
                  <textarea
                    rows={3}
                    value={oversightForm.shiftSummary}
                    onChange={(e) => setOversightForm({ ...oversightForm, shiftSummary: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">شرح الإجراء</label>
                  <textarea
                    rows={3}
                    value={oversightForm.actionExplanation}
                    onChange={(e) => setOversightForm({ ...oversightForm, actionExplanation: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">رفع صور متعددة (إجباري)</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) =>
                      setOversightForm({ ...oversightForm, photos: e.target.files ? Array.from(e.target.files) : [] })
                    }
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300"
                    required
                  />
                </div>

                <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition">
                  إرسال التقرير الرقابي
                </button>
              </form>
            </div>

            {oversightReports.length > 0 && (
              <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-xl font-bold text-white">سجل التقارير الرقابية</h3>
                <div className="space-y-3">
                  {oversightReports.map((r: any) => (
                    <div key={r.id} className="p-4 bg-slate-950 border border-purple-500/20 rounded-2xl space-y-2 text-sm">
                      <div className="flex justify-between font-bold text-white">
                        <span>المعني: {r.targetPersonName} ({r.targetPersonDiscordId})</span>
                        <span className="text-purple-400">الرقابي: {r.username}</span>
                      </div>
                      <p className="text-slate-300">تعامل مع مواطن: {r.handledCitizen} | توجيه إنذار: {r.issuedWarning} ({r.warningReason})</p>
                      <p className="text-slate-300">أحداث الدوام: {r.shiftSummary}</p>
                      <p className="text-slate-300">شرح الإجراء: {r.actionExplanation}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(r.photoUrls || []).map((url: string, idx: number) => (
                          <a key={idx} href={url} target="_blank" rel="noreferrer" className="text-xs text-purple-400 underline">
                            صورة {idx + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TX Request System */}
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6">
              <h2 className="text-2xl font-black text-white">نظام طلب الـ TX (الخطوة 1: رفع الطلب)</h2>
              <form onSubmit={submitTxRequest} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">الاسم</label>
                  <input
                    type="text"
                    value={txForm.personName}
                    onChange={(e) => setTxForm({ ...txForm, personName: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">ID</label>
                  <input
                    type="text"
                    value={txForm.targetId}
                    onChange={(e) => setTxForm({ ...txForm, targetId: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">السبب</label>
                  <input
                    type="text"
                    value={txForm.reason}
                    onChange={(e) => setTxForm({ ...txForm, reason: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>
                <div className="md:col-span-3">
                  <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition">
                    رفع طلب TX
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto pt-2">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الاسم</th>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">السبب</th>
                      <th className="py-3 px-4">مقدم الطلب</th>
                      <th className="py-3 px-4">الحالة</th>
                      <th className="py-3 px-4">الإثبات</th>
                      {isOversightLead && <th className="py-3 px-4">الخطوة 2 (قبول)</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {txRequests.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{tx.personName}</td>
                        <td className="py-3 px-4 text-purple-300">{tx.targetId}</td>
                        <td className="py-3 px-4 text-slate-300">{tx.reason}</td>
                        <td className="py-3 px-4 text-slate-300">{tx.requesterUsername}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              tx.status === 'approved'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                                : 'bg-amber-950 text-amber-400 border border-amber-500/40'
                            }`}
                          >
                            {tx.status === 'approved' ? 'معتمد' : 'قيد الانتظار'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {tx.proofUrl ? (
                            <a href={tx.proofUrl} target="_blank" rel="noreferrer" className="text-purple-400 underline">
                              عرض الإثبات
                            </a>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                        {isOversightLead && (
                          <td className="py-3 px-4">
                            {tx.status === 'pending' ? (
                              <button
                                onClick={() => {
                                  setTxApprovalModal({ txId: tx.id, personName: tx.personName, targetId: tx.targetId });
                                  setTxConfirmWord('');
                                  setTxProofFile(null);
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                              >
                                قبول
                              </button>
                            ) : (
                              <span className="text-xs text-emerald-400 font-semibold">مؤكد ({tx.approvedByUsername})</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {isOversightLead && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white">تعيين رقابي جديد</h3>
                  <form onSubmit={submitAssignInspector} className="space-y-3">
                    <input
                      type="text"
                      placeholder="معرف Discord العضو"
                      value={assignForm.targetDiscordId}
                      onChange={(e) => setAssignForm({ ...assignForm, targetDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="اسم العضو"
                      value={assignForm.targetUsername}
                      onChange={(e) => setAssignForm({ ...assignForm, targetUsername: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="إشعار / ملاحظة التعيين"
                      value={assignForm.note}
                      onChange={(e) => setAssignForm({ ...assignForm, note: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-xl transition">
                      تعيين رقابي وإرسال إشعار
                    </button>
                  </form>
                </div>

                <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white">تسجيل إنذار أو فصل أو ترقية</h3>
                  <form onSubmit={submitDisciplinaryAction} className="space-y-3">
                    <input
                      type="text"
                      placeholder="معرف Discord المستهدف"
                      value={disciplinaryForm.targetDiscordId}
                      onChange={(e) => setDisciplinaryForm({ ...disciplinaryForm, targetDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="اسم الإداري / الرقابي"
                      value={disciplinaryForm.targetUsername}
                      onChange={(e) => setDisciplinaryForm({ ...disciplinaryForm, targetUsername: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                    <select
                      value={disciplinaryForm.actionType}
                      onChange={(e) => setDisciplinaryForm({ ...disciplinaryForm, actionType: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    >
                      <option value="warning">إنذار</option>
                      <option value="dismissal">فصل</option>
                      <option value="promotion">ترقية</option>
                    </select>
                    <input
                      type="text"
                      placeholder="السبب الإجباري"
                      value={disciplinaryForm.reason}
                      onChange={(e) => setDisciplinaryForm({ ...disciplinaryForm, reason: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                    <button type="submit" className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl transition">
                      تنفيذ الإجراء وتسجيله
                    </button>
                  </form>
                </div>
              </div>
            )}

            {txApprovalModal && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-purple-500/40 rounded-2xl max-w-md w-full p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">تأكيد تسليم TX (الخطوة 2)</h3>
                    <button
                      onClick={() => {
                        setTxApprovalModal(null);
                        setTxConfirmWord('');
                        setTxProofFile(null);
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <p className="text-sm text-purple-200">
                    الطلب الخاص بـ: <strong>{txApprovalModal.personName}</strong> (ID: <strong>{txApprovalModal.targetId}</strong>). لا يُعتمد الطلب إلا بكتابة كلمة <strong>"تم"</strong> ورفع صورة الإثبات.
                  </p>
                  <form onSubmit={confirmTxApproval} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">اكتب كلمة "تم" للتأكيد</label>
                      <input
                        type="text"
                        value={txConfirmWord}
                        onChange={(e) => setTxConfirmWord(e.target.value)}
                        placeholder="تم"
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-purple-300 mb-1">رفع صورة إثبات تسليم الـ TX داخل السيرفر</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setTxProofFile(e.target.files ? e.target.files[0] : null)}
                        className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition">
                      اعتماد وإغلاق الطلب
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 1. Interviews */}
        {activeTab === 'interviews' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6 max-w-2xl mx-auto">
              <h2 className="text-2xl font-black text-white">نموذج المقابلات الإدارية (جميع الحقول إجبارية)</h2>
              <form onSubmit={submitInterview} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">اسم المرشح</label>
                    <input
                      type="text"
                      value={interviewForm.candidateName}
                      onChange={(e) => setInterviewForm({ ...interviewForm, candidateName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord للمرشح</label>
                    <input
                      type="text"
                      value={interviewForm.candidateDiscordId}
                      onChange={(e) => setInterviewForm({ ...interviewForm, candidateDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">نتيجة المقابلة</label>
                  <select
                    value={interviewForm.result}
                    onChange={(e) => setInterviewForm({ ...interviewForm, result: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  >
                    <option value="accepted">تم القبول</option>
                    <option value="rejected">تم الرفض</option>
                    <option value="pending">قيد الدراسة</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">تفاصيل المقابلة</label>
                  <textarea
                    rows={3}
                    value={interviewForm.details}
                    onChange={(e) => setInterviewForm({ ...interviewForm, details: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">إرفاق صور أو فيديو (إجباري)</label>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={(e) => setInterviewForm({ ...interviewForm, media: e.target.files ? e.target.files[0] : null })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300"
                    required
                  />
                </div>

                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition">
                  حفظ المقابلة
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">سجل المقابلات الإدارية</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">المرشح</th>
                      <th className="py-3 px-4">النتيجة</th>
                      <th className="py-3 px-4">التفاصيل</th>
                      <th className="py-3 px-4">القائم بالمقابلة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {interviews.map((i: any) => (
                      <tr key={i.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{i.candidateName}</td>
                        <td className="py-3 px-4 font-semibold text-purple-300">{INTERVIEW_RESULT_LABELS[i.result] || i.result}</td>
                        <td className="py-3 px-4 text-slate-300">{i.details}</td>
                        <td className="py-3 px-4 text-slate-400">{i.username}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. Ban Team */}
        {activeTab === 'bans' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6 max-w-2xl mx-auto">
              <h2 className="text-2xl font-black text-white">قسم الباند (Ban Team)</h2>
              <form onSubmit={submitBan} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">اسم الشخص</label>
                    <input
                      type="text"
                      value={banForm.personName}
                      onChange={(e) => setBanForm({ ...banForm, personName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord الإجباري</label>
                    <input
                      type="text"
                      value={banForm.personDiscordId}
                      onChange={(e) => setBanForm({ ...banForm, personDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">سبب الباند</label>
                  <input
                    type="text"
                    value={banForm.reason}
                    onChange={(e) => setBanForm({ ...banForm, reason: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">تفاصيل المخالفة</label>
                  <textarea
                    rows={3}
                    value={banForm.details}
                    onChange={(e) => setBanForm({ ...banForm, details: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">صورة إثبات الباند (إجباري)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBanForm({ ...banForm, proof: e.target.files ? e.target.files[0] : null })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300"
                    required
                  />
                </div>

                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition">
                  تسجيل الباند
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">سجل الباندات</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الشخص</th>
                      <th className="py-3 px-4">معرف Discord</th>
                      <th className="py-3 px-4">السبب</th>
                      <th className="py-3 px-4">المنفذ</th>
                      <th className="py-3 px-4">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {bans.map((b: any) => (
                      <tr key={b.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{b.personName}</td>
                        <td className="py-3 px-4 text-purple-300">{b.personDiscordId}</td>
                        <td className="py-3 px-4 text-slate-300">{b.reason}</td>
                        <td className="py-3 px-4 text-slate-300">{b.username}</td>
                        <td className="py-3 px-4 text-slate-400">{new Date(b.createdAt).toLocaleString('ar-SA')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. Transfer Department */}
        {activeTab === 'transfers' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6 max-w-2xl mx-auto">
              <h2 className="text-2xl font-black text-white">قسم النقل (جميع الحقول إجبارية)</h2>
              <form onSubmit={submitTransfer} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">اسم الشخص المنقول</label>
                    <input
                      type="text"
                      value={transferForm.personName}
                      onChange={(e) => setTransferForm({ ...transferForm, personName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord</label>
                    <input
                      type="text"
                      value={transferForm.personDiscordId}
                      onChange={(e) => setTransferForm({ ...transferForm, personDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">سبب النقل</label>
                  <input
                    type="text"
                    value={transferForm.reason}
                    onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">تفاصيل المقابلة والنقل</label>
                  <textarea
                    rows={3}
                    value={transferForm.details}
                    onChange={(e) => setTransferForm({ ...transferForm, details: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">إرفاق صور/ملفات (إجباري)</label>
                    <input
                      type="file"
                      onChange={(e) => setTransferForm({ ...transferForm, media: e.target.files ? e.target.files[0] : null })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">رفع فيديو المقابلة (يدعم حتى 6 دقائق)</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setTransferForm({ ...transferForm, video: e.target.files ? e.target.files[0] : null })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300 text-sm"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition">
                  تسجيل طلب النقل
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">سجل النقل</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الشخص</th>
                      <th className="py-3 px-4">معرف Discord</th>
                      <th className="py-3 px-4">السبب</th>
                      <th className="py-3 px-4">التفاصيل</th>
                      <th className="py-3 px-4">المسؤول</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {transfers.map((t: any) => (
                      <tr key={t.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{t.personName}</td>
                        <td className="py-3 px-4 text-purple-300">{t.personDiscordId}</td>
                        <td className="py-3 px-4 text-slate-300">{t.reason}</td>
                        <td className="py-3 px-4 text-slate-300">{t.details}</td>
                        <td className="py-3 px-4 text-slate-400">{t.username}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. Compensation Department */}
        {activeTab === 'compensations' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6 max-w-2xl mx-auto">
              <h2 className="text-2xl font-black text-white">قسم التعويض (جميع الحقول إجبارية)</h2>
              <form onSubmit={submitCompensation} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">اسم الشخص</label>
                    <input
                      type="text"
                      value={compensationForm.personName}
                      onChange={(e) => setCompensationForm({ ...compensationForm, personName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord</label>
                    <input
                      type="text"
                      value={compensationForm.personDiscordId}
                      onChange={(e) => setCompensationForm({ ...compensationForm, personDiscordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">قيمة التعويض</label>
                    <input
                      type="text"
                      value={compensationForm.amount}
                      onChange={(e) => setCompensationForm({ ...compensationForm, amount: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">سبب التعويض</label>
                    <input
                      type="text"
                      value={compensationForm.reason}
                      onChange={(e) => setCompensationForm({ ...compensationForm, reason: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">صور إثبات إتمام التعويض (إجباري)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCompensationForm({ ...compensationForm, proof: e.target.files ? e.target.files[0] : null })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2 text-slate-300"
                    required
                  />
                </div>

                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition">
                  تسجيل التعويض
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">سجل التعويضات</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الشخص</th>
                      <th className="py-3 px-4">قيمة التعويض</th>
                      <th className="py-3 px-4">السبب</th>
                      <th className="py-3 px-4">المسؤول</th>
                      <th className="py-3 px-4">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {compensations.map((c: any) => (
                      <tr key={c.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{c.personName}</td>
                        <td className="py-3 px-4 font-black text-emerald-400">{c.amount}</td>
                        <td className="py-3 px-4 text-slate-300">{c.reason}</td>
                        <td className="py-3 px-4 text-slate-300">{c.username}</td>
                        <td className="py-3 px-4 text-slate-400">{new Date(c.createdAt).toLocaleString('ar-SA')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. Content Creators */}
        {activeTab === 'creators' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-8 shadow-xl space-y-6 max-w-2xl mx-auto">
              <h2 className="text-2xl font-black text-white">قسم صناع المحتوى (نموذج التقديم)</h2>
              <form onSubmit={submitCreator} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">الاسم</label>
                    <input
                      type="text"
                      value={creatorForm.creatorName}
                      onChange={(e) => setCreatorForm({ ...creatorForm, creatorName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">العمر</label>
                    <input
                      type="text"
                      value={creatorForm.age}
                      onChange={(e) => setCreatorForm({ ...creatorForm, age: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">يوزر Discord</label>
                    <input
                      type="text"
                      value={creatorForm.discordUsername}
                      onChange={(e) => setCreatorForm({ ...creatorForm, discordUsername: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">معرف Discord</label>
                    <input
                      type="text"
                      value={creatorForm.discordId}
                      onChange={(e) => setCreatorForm({ ...creatorForm, discordId: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">اسم الحساب</label>
                    <input
                      type="text"
                      value={creatorForm.accountName}
                      onChange={(e) => setCreatorForm({ ...creatorForm, accountName: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">المنصة</label>
                    <select
                      value={creatorForm.platform}
                      onChange={(e) => setCreatorForm({ ...creatorForm, platform: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    >
                      <option value="TikTok">TikTok</option>
                      <option value="YouTube">YouTube</option>
                      <option value="Kick">Kick</option>
                      <option value="Twitch">Twitch</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-1">عدد المتابعين</label>
                    <input
                      type="text"
                      value={creatorForm.followers}
                      onChange={(e) => setCreatorForm({ ...creatorForm, followers: e.target.value })}
                      className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">رابط الحساب</label>
                  <input
                    type="url"
                    value={creatorForm.accountLink}
                    onChange={(e) => setCreatorForm({ ...creatorForm, accountLink: e.target.value })}
                    className="w-full bg-slate-950 border border-purple-500/30 rounded-xl px-4 py-2.5 text-white"
                    required
                  />
                </div>

                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition">
                  إرسال طلب صانع المحتوى
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-white">سجل المتقدمين لصناع المحتوى</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الاسم</th>
                      <th className="py-3 px-4">المنصة</th>
                      <th className="py-3 px-4">المتابعين</th>
                      <th className="py-3 px-4">الحساب</th>
                      <th className="py-3 px-4">الحالة</th>
                      {isContentManager && <th className="py-3 px-4">الإجراء</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {creators.map((c: any) => (
                      <tr key={c.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-bold text-white">{c.creatorName}</td>
                        <td className="py-3 px-4 text-purple-300">{c.platform}</td>
                        <td className="py-3 px-4 text-slate-300">{c.followers}</td>
                        <td className="py-3 px-4">
                          <a href={c.accountLink} target="_blank" rel="noreferrer" className="text-purple-400 underline">
                            {c.accountName}
                          </a>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              c.status === 'accepted'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                                : c.status === 'rejected'
                                  ? 'bg-rose-950 text-rose-400 border border-rose-500/40'
                                  : 'bg-amber-950 text-amber-400 border border-amber-500/40'
                            }`}
                          >
                            {c.status === 'accepted' ? 'تم القبول' : c.status === 'rejected' ? 'تم الرفض' : 'قيد المراجعة'}
                          </span>
                        </td>
                        {isContentManager && (
                          <td className="py-3 px-4 flex items-center gap-2">
                            <button
                              onClick={() => updateCreatorStatus(c.id, 'accepted')}
                              className="p-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg transition"
                              title="تم القبول"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => updateCreatorStatus(c.id, 'rejected')}
                              className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition"
                              title="تم الرفض"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h3 className="text-2xl font-black text-white flex items-center gap-3">
                  <Award className="w-8 h-8 text-purple-400" />
                  <span>لوحة الإنجازات الشاملة (Leaderboard)</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'points', label: 'الأعلى نقاطاً' },
                    { key: 'totalHours', label: 'الأكثر ساعات دوام' },
                    { key: 'reportsCount', label: 'الأكثر تقارير' },
                    { key: 'servicesCount', label: 'الأكثر خدمات أعضاء' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      onClick={() => setLeaderboardSort(item.key as any)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                        leaderboardSort === item.key
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-950 border border-purple-500/30 text-purple-300 hover:bg-purple-950/40'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">الترتيب</th>
                      <th className="py-3 px-4">الإداري</th>
                      <th className="py-3 px-4">معرف Discord</th>
                      <th className="py-3 px-4">الرتبة</th>
                      <th className="py-3 px-4">إجمالي النقاط</th>
                      <th className="py-3 px-4">ساعات الدوام</th>
                      <th className="py-3 px-4">التقارير</th>
                      <th className="py-3 px-4">خدمات الأعضاء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {sortedLeaderboard.map((item, index) => (
                      <tr key={item.userId} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 font-black text-purple-400">#{index + 1}</td>
                        <td className="py-3 px-4 font-bold text-white">{item.username}</td>
                        <td className="py-3 px-4 text-slate-400">{item.userId}</td>
                        <td className="py-3 px-4 text-slate-300">{item.role}</td>
                        <td className="py-3 px-4 font-black text-emerald-400">{item.points} نقطة</td>
                        <td className="py-3 px-4 text-purple-200">{item.totalHours} ساعة</td>
                        <td className="py-3 px-4 text-slate-300">{item.reportsCount}</td>
                        <td className="py-3 px-4 text-slate-300">{item.servicesCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Audit Logs Tab (Upper Management only) */}
        {activeTab === 'logs' && isUpperManagement && (
          <div className="space-y-8">
            <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-6">
              <h3 className="text-2xl font-black text-white flex items-center gap-3">
                <List className="w-8 h-8 text-purple-400" />
                <span>سجل اللوقات الشامل (الإدارة العليا)</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-purple-300 text-sm font-bold">
                      <th className="py-3 px-4">التاريخ والوقت</th>
                      <th className="py-3 px-4">الإداري</th>
                      <th className="py-3 px-4">الرتبة</th>
                      <th className="py-3 px-4">الحدث</th>
                      <th className="py-3 px-4">التفاصيل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10 text-sm">
                    {logs.map((log: any) => (
                      <tr key={log.id} className="hover:bg-purple-950/20">
                        <td className="py-3 px-4 text-slate-400">{new Date(log.createdAt).toLocaleString('ar-SA')}</td>
                        <td className="py-3 px-4 font-bold text-white">{log.username}</td>
                        <td className="py-3 px-4 text-purple-300">{log.role}</td>
                        <td className="py-3 px-4 font-semibold text-emerald-400">{log.action}</td>
                        <td className="py-3 px-4 text-slate-300">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}