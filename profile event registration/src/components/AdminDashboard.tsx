import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Users, TrendingUp, MapPin, Award, LogOut, Download, Filter, X, CheckCircle, Circle, UserCheck, UserX } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import toast from 'react-hot-toast';

interface Registration {
  id: string;
  name: string;
  mobile: string;
  email: string;
  dob: string;
  gender: string;
  category_name: string;
  native_dist: string;
  place_town: string;
  institute_district: string;
  created_at: string;
  attended?: boolean;
  attended_at?: string;
  attended_by?: string;
}

interface DistrictTarget {
  name: string;
  target: number;
  actual: number;
}

const DISTRICT_TARGETS: Record<string, number> = {
  'Kasaragod': 30,
  'Kannur': 100,
  'Kozhikode South': 250,
  'Kozhikode North': 50,
  'Malappuram East': 250,
  'Malappuram West': 300,
  'Wayanad': 50,
  'Thrissur': 25,
  'Kollam': 40,
  'Ernakulam': 50,
  'Thiruvananthapuram': 20,
  'Kottayam': 20,
  'Palakkad': 120,
  'Idukki': 20,
  'Alappuzha': 25,
  'Pathanamthitta': 50
};

const TOTAL_TARGET = 1400;

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryStats, setCategoryStats] = useState<Record<string, number>>({});
  const [genderStats, setGenderStats] = useState<Record<string, number>>({});
  const [districtRegistrationStats, setDistrictRegistrationStats] = useState<DistrictTarget[]>([]);
  const [districtAttendanceStats, setDistrictAttendanceStats] = useState<DistrictTarget[]>([]);

  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterAttendance, setFilterAttendance] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [displayCount, setDisplayCount] = useState(20);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isMarkingAttendance, setIsMarkingAttendance] = useState(false);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      let allData: Registration[] = [];
      let from = 0;
      const batchSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('profile_registrations')
          .select('*')
          .order('created_at', { ascending: false })
          .range(from, from + batchSize - 1);

        if (error) throw error;

        if (data && data.length > 0) {
          allData = [...allData, ...data];
          from += batchSize;
          hasMore = data.length === batchSize;
        } else {
          hasMore = false;
        }
      }

      setRegistrations(allData);
      processStatistics(allData);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const processStatistics = (data: Registration[]) => {
    // Category-wise statistics
    const categoryCount: Record<string, number> = {};
    data.forEach(reg => {
      const category = reg.category_name || 'Unknown';
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });
    setCategoryStats(categoryCount);

    // Gender-wise statistics
    const genderCount: Record<string, number> = {};
    data.forEach(reg => {
      const gender = reg.gender || 'Not specified';
      genderCount[gender] = (genderCount[gender] || 0) + 1;
    });
    setGenderStats(genderCount);

    // District-wise registration statistics with targets
    const districtRegistrationCount: Record<string, number> = {};
    data.forEach(reg => {
      const district = reg.native_dist || 'Unknown';
      districtRegistrationCount[district] = (districtRegistrationCount[district] || 0) + 1;
    });

    const registrationData: DistrictTarget[] = Object.keys(DISTRICT_TARGETS).map(district => ({
      name: district,
      target: DISTRICT_TARGETS[district],
      actual: districtRegistrationCount[district] || 0
    }));

    // Sort by percentage completion (leaderboard mode: highest percentage first)
    registrationData.sort((a, b) => {
      const percentageA = (a.actual / a.target) * 100;
      const percentageB = (b.actual / b.target) * 100;
      return percentageB - percentageA;
    });
    setDistrictRegistrationStats(registrationData);

    // District-wise attendance statistics with targets
    const districtAttendanceCount: Record<string, number> = {};
    data.forEach(reg => {
      if (reg.attended === true) {
        const district = reg.native_dist || 'Unknown';
        districtAttendanceCount[district] = (districtAttendanceCount[district] || 0) + 1;
      }
    });

    const attendanceData: DistrictTarget[] = Object.keys(DISTRICT_TARGETS).map(district => ({
      name: district,
      target: DISTRICT_TARGETS[district],
      actual: districtAttendanceCount[district] || 0
    }));

    // Sort by percentage completion (leaderboard mode: highest percentage first)
    attendanceData.sort((a, b) => {
      const percentageA = (a.actual / a.target) * 100;
      const percentageB = (b.actual / b.target) * 100;
      return percentageB - percentageA;
    });
    setDistrictAttendanceStats(attendanceData);
  };

  const toggleAttendance = async (registrationId: string, currentStatus: boolean) => {
    try {
      const newStatus = !currentStatus;
      const updateData: {
        attended: boolean;
        attended_at?: string | null;
        attended_by?: string | null;
      } = {
        attended: newStatus,
        attended_at: newStatus ? new Date().toISOString() : null,
        attended_by: newStatus ? 'admin' : null
      };

      const { error } = await supabase
        .from('profile_registrations')
        .update(updateData)
        .eq('id', registrationId);

      if (error) throw error;

      // Update local state immediately for better UX
      const updatedRegistrations = registrations.map(reg =>
        reg.id === registrationId
          ? { ...reg, ...updateData }
          : reg
      );

      setRegistrations(updatedRegistrations);
      processStatistics(updatedRegistrations);

      toast.success(newStatus ? 'Attendance marked' : 'Attendance removed');
    } catch (error) {
      console.error('Error toggling attendance:', error);
      toast.error('Failed to update attendance');
      // Refetch on error to ensure consistency
      fetchRegistrations();
    }
  };

  const markBulkAttendance = async () => {
    if (selectedIds.size === 0) {
      toast.error('No registrations selected');
      return;
    }

    setIsMarkingAttendance(true);
    try {
      const selectedRegistrations = registrations.filter(reg => selectedIds.has(reg.id));
      const notYetAttended = selectedRegistrations.filter(reg => !reg.attended);
      const alreadyAttended = selectedRegistrations.filter(reg => reg.attended);

      if (notYetAttended.length === 0) {
        toast.error('All selected registrations are already marked as attended');
        setIsMarkingAttendance(false);
        return;
      }

      const timestamp = new Date().toISOString();
      const updates = notYetAttended.map(reg =>
        supabase
          .from('profile_registrations')
          .update({
            attended: true,
            attended_at: timestamp,
            attended_by: 'admin'
          })
          .eq('id', reg.id)
      );

      await Promise.all(updates);

      // Update local state immediately
      const updatedRegistrations = registrations.map(reg => {
        if (selectedIds.has(reg.id) && !reg.attended) {
          return {
            ...reg,
            attended: true,
            attended_at: timestamp,
            attended_by: 'admin'
          };
        }
        return reg;
      });

      setRegistrations(updatedRegistrations);
      processStatistics(updatedRegistrations);

      const message = alreadyAttended.length > 0
        ? `Marked ${notYetAttended.length} attendees (${alreadyAttended.length} already marked)`
        : `Marked ${notYetAttended.length} attendees`;

      toast.success(message);
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Error marking bulk attendance:', error);
      toast.error('Failed to mark attendance');
      // Refetch on error to ensure consistency
      fetchRegistrations();
    } finally {
      setIsMarkingAttendance(false);
    }
  };

  const removeBulkAttendance = async () => {
    if (selectedIds.size === 0) {
      toast.error('No registrations selected');
      return;
    }

    setIsMarkingAttendance(true);
    try {
      const selectedRegistrations = registrations.filter(reg => selectedIds.has(reg.id));
      const currentlyAttended = selectedRegistrations.filter(reg => reg.attended);
      const alreadyNotAttended = selectedRegistrations.filter(reg => !reg.attended);

      if (currentlyAttended.length === 0) {
        toast.error('None of the selected registrations are marked as attended');
        setIsMarkingAttendance(false);
        return;
      }

      const updates = currentlyAttended.map(reg =>
        supabase
          .from('profile_registrations')
          .update({
            attended: false,
            attended_at: null,
            attended_by: null
          })
          .eq('id', reg.id)
      );

      await Promise.all(updates);

      // Update local state immediately
      const updatedRegistrations = registrations.map(reg => {
        if (selectedIds.has(reg.id) && reg.attended) {
          return {
            ...reg,
            attended: false,
            attended_at: null,
            attended_by: null
          };
        }
        return reg;
      });

      setRegistrations(updatedRegistrations);
      processStatistics(updatedRegistrations);

      const message = alreadyNotAttended.length > 0
        ? `Removed attendance for ${currentlyAttended.length} registrations (${alreadyNotAttended.length} were not attended)`
        : `Removed attendance for ${currentlyAttended.length} registrations`;

      toast.success(message);
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Error removing bulk attendance:', error);
      toast.error('Failed to remove attendance');
      // Refetch on error to ensure consistency
      fetchRegistrations();
    } finally {
      setIsMarkingAttendance(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredRegistrations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRegistrations.map(reg => reg.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    if (percentage >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const filteredRegistrations = registrations.filter(reg => {
    if (filterCategory && reg.category_name !== filterCategory) return false;
    if (filterDistrict && reg.native_dist !== filterDistrict) return false;
    if (filterGender && reg.gender !== filterGender) return false;
    if (filterAttendance === 'attended' && !reg.attended) return false;
    if (filterAttendance === 'not_attended' && reg.attended) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        reg.name.toLowerCase().includes(query) ||
        reg.email.toLowerCase().includes(query) ||
        reg.mobile.includes(query)
      );
    }
    return true;
  });

  const clearFilters = () => {
    setFilterCategory('');
    setFilterDistrict('');
    setFilterGender('');
    setFilterAttendance('');
    setSearchQuery('');
  };

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Mobile', 'Date of Birth', 'Gender', 'Category', 'Native District', 'Native Place', 'Institute District', 'Registration Date', 'Attendance Status', 'Attended At', 'Attended By'];
    const csvData = filteredRegistrations.map(reg => [
      reg.name,
      reg.email,
      reg.mobile,
      reg.dob,
      reg.gender,
      reg.category_name,
      reg.native_dist,
      reg.place_town,
      reg.institute_district,
      new Date(reg.created_at).toLocaleDateString(),
      reg.attended ? 'Attended' : 'Not Attended',
      reg.attended_at ? new Date(reg.attended_at).toLocaleString() : '-',
      reg.attended_by || '-'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `profile_registrations_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeFilterCount = [filterCategory, filterDistrict, filterGender, filterAttendance, searchQuery].filter(Boolean).length;

  const attendedCount = registrations.filter(r => r.attended === true).length;
  const notAttendedCount = registrations.length - attendedCount;
  const attendancePercentage = registrations.length > 0 ? (attendedCount / registrations.length) * 100 : 0;

  const pieChartData = [
    { name: 'Attended', value: attendedCount, color: '#10b981' },
    { name: 'Not Attended', value: notAttendedCount, color: '#f59e0b' }
  ];

  const totalActual = districtAttendanceStats.reduce((sum, d) => sum + d.actual, 0);
  const overallProgress = (totalActual / TOTAL_TARGET) * 100;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-4 sm:py-6 lg:py-8 px-3 sm:px-4 lg:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">Admin Dashboard</h1>
            <p className="text-sm sm:text-base text-slate-600">PROFILE Event Registration Analytics</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => window.location.pathname = '/attendance'}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm w-full sm:w-auto"
            >
              <TrendingUp size={16} />
              <span>Attendance</span>
            </button>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm w-full sm:w-auto"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Overall Progress Card */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4">Overall Progress</h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-blue-600">{totalActual}</p>
              <p className="text-sm sm:text-base text-slate-600">of {TOTAL_TARGET} participants</p>
            </div>
            <div className="sm:text-right">
              <p className="text-2xl sm:text-3xl font-bold text-slate-800">{overallProgress.toFixed(1)}%</p>
              <p className="text-sm sm:text-base text-slate-600">Complete</p>
            </div>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-4 sm:h-6 overflow-hidden">
            <div
              className={`h-4 sm:h-6 transition-all duration-500 ${getProgressColor(overallProgress)}`}
              style={{ width: `${Math.min(overallProgress, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Attendance Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Total Registrations */}
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-slate-800">Total Registrations</h3>
              <Users className="text-blue-600" size={20} />
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-blue-600">{registrations.length}</p>
          </div>

          {/* Total Attendance */}
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-slate-800">Total Attendance</h3>
              <UserCheck className="text-green-600" size={20} />
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-green-600">{attendedCount}</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">{attendancePercentage.toFixed(1)}% of registrations</p>
          </div>

          {/* Pending Check-ins */}
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-slate-800">Pending Check-ins</h3>
              <Circle className="text-orange-600" size={20} />
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-orange-600">{notAttendedCount}</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">{(100 - attendancePercentage).toFixed(1)}% remaining</p>
          </div>

          {/* Districts */}
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-slate-800">Districts</h3>
              <MapPin className="text-slate-600" size={20} />
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-slate-600">{districtRegistrationStats.length}</p>
          </div>
        </div>

        {/* Attendance Pie Chart */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4 sm:mb-6">Attendance Overview</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <h3 className="text-lg font-semibold text-slate-800">Attended</h3>
                </div>
                <p className="text-3xl font-bold text-green-600">{attendedCount}</p>
                <p className="text-sm text-slate-600 mt-1">{attendancePercentage.toFixed(1)}% of total registrations</p>
              </div>
              <div className="border border-orange-200 bg-orange-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <h3 className="text-lg font-semibold text-slate-800">Not Attended</h3>
                </div>
                <p className="text-3xl font-bold text-orange-600">{notAttendedCount}</p>
                <p className="text-sm text-slate-600 mt-1">{(100 - attendancePercentage).toFixed(1)}% pending check-in</p>
              </div>
            </div>
          </div>
        </div>

        {/* Gender-wise Classification */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4 sm:mb-6">Gender Distribution</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {Object.entries(genderStats).map(([gender, count]) => (
              <div key={gender} className="border border-slate-200 rounded-lg p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-semibold text-slate-700 mb-2">{gender}</h3>
                <p className="text-2xl sm:text-3xl font-bold text-blue-600">{count}</p>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  {((count / registrations.length) * 100).toFixed(1)}% of total
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Category-wise Classification */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-4 sm:mb-6">Category Distribution</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {Object.entries(categoryStats)
              .sort((a, b) => b[1] - a[1])
              .map(([category, count]) => (
                <div key={category} className="border border-slate-200 rounded-lg p-3 sm:p-4">
                  <h3 className="text-sm sm:text-base font-semibold text-slate-700 mb-1">{category}</h3>
                  <p className="text-xl sm:text-2xl font-bold text-green-600">{count}</p>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${(count / registrations.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* District-wise Registration Performance - Leaderboard */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Award size={24} className="text-blue-500" />
            District Registration Performance
          </h2>
          <p className="text-sm text-slate-600 mb-4 sm:mb-6">Ranked by registration vs targets</p>
          <div className="space-y-3 sm:space-y-4">
            {districtRegistrationStats.map((district, index) => {
              const percentage = (district.actual / district.target) * 100;
              const rankColors = [
                'bg-gradient-to-r from-yellow-400 to-yellow-500 text-white',
                'bg-gradient-to-r from-slate-300 to-slate-400 text-white',
                'bg-gradient-to-r from-orange-400 to-orange-500 text-white'
              ];
              const rankColor = index < 3 ? rankColors[index] : 'bg-slate-100 text-slate-700';

              return (
                <div key={district.name} className={`border ${index < 3 ? 'border-slate-300 shadow-md' : 'border-slate-200'} rounded-lg p-3 sm:p-4 hover:shadow-lg transition-shadow`}>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 ${rankColor} rounded-full flex items-center justify-center font-bold text-lg sm:text-xl`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-1">
                        <h3 className="text-base sm:text-lg font-semibold text-slate-800 truncate">{district.name}</h3>
                        <div className="flex items-center gap-2 sm:text-right">
                          <span className="text-lg sm:text-xl font-bold text-slate-800">{district.actual}</span>
                          <span className="text-sm text-slate-600">/ {district.target}</span>
                          <span className="text-base sm:text-lg font-bold text-blue-600 ml-2">{percentage.toFixed(1)}%</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 sm:h-4 overflow-hidden">
                        <div
                          className={`h-3 sm:h-4 transition-all duration-500 ${getProgressColor(percentage)}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                      {percentage >= 100 && (
                        <p className="text-green-600 font-semibold mt-1.5 text-xs sm:text-sm flex items-center gap-1">
                          <Award size={14} /> Target achieved!
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* District-wise Attendance Performance - Leaderboard */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Award size={24} className="text-green-500" />
            District Attendance Performance
          </h2>
          <p className="text-sm text-slate-600 mb-4 sm:mb-6">Ranked by attendance vs targets</p>
          <div className="space-y-3 sm:space-y-4">
            {districtAttendanceStats.map((district, index) => {
              const percentage = (district.actual / district.target) * 100;
              const rankColors = [
                'bg-gradient-to-r from-yellow-400 to-yellow-500 text-white',
                'bg-gradient-to-r from-slate-300 to-slate-400 text-white',
                'bg-gradient-to-r from-orange-400 to-orange-500 text-white'
              ];
              const rankColor = index < 3 ? rankColors[index] : 'bg-slate-100 text-slate-700';

              return (
                <div key={district.name} className={`border ${index < 3 ? 'border-slate-300 shadow-md' : 'border-slate-200'} rounded-lg p-3 sm:p-4 hover:shadow-lg transition-shadow`}>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 ${rankColor} rounded-full flex items-center justify-center font-bold text-lg sm:text-xl`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-1">
                        <h3 className="text-base sm:text-lg font-semibold text-slate-800 truncate">{district.name}</h3>
                        <div className="flex items-center gap-2 sm:text-right">
                          <span className="text-lg sm:text-xl font-bold text-slate-800">{district.actual}</span>
                          <span className="text-sm text-slate-600">/ {district.target}</span>
                          <span className="text-base sm:text-lg font-bold text-blue-600 ml-2">{percentage.toFixed(1)}%</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 sm:h-4 overflow-hidden">
                        <div
                          className={`h-3 sm:h-4 transition-all duration-500 ${getProgressColor(percentage)}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                      {percentage >= 100 && (
                        <p className="text-green-600 font-semibold mt-1.5 text-xs sm:text-sm flex items-center gap-1">
                          <Award size={14} /> Target achieved!
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* All Registrations */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800">All Registrations</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm sm:text-base font-medium"
              >
                <Filter size={18} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-white text-blue-600 rounded-full px-2 py-0.5 text-xs font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm sm:text-base font-medium"
              >
                <Download size={18} />
                Export CSV
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800">Filter Registrations</h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    <X size={16} />
                    Clear All
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
                  <input
                    type="text"
                    placeholder="Name, email, or mobile"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value="">All Categories</option>
                    {Object.keys(categoryStats).sort().map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">District</label>
                  <select
                    value={filterDistrict}
                    onChange={(e) => setFilterDistrict(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value="">All Districts</option>
                    {Object.keys(DISTRICT_TARGETS).sort().map(dist => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Gender</label>
                  <select
                    value={filterGender}
                    onChange={(e) => setFilterGender(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value="">All Genders</option>
                    {Object.keys(genderStats).sort().map(gender => (
                      <option key={gender} value={gender}>{gender}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Attendance</label>
                  <select
                    value={filterAttendance}
                    onChange={(e) => setFilterAttendance(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value="">All Status</option>
                    <option value="attended">Attended</option>
                    <option value="not_attended">Not Attended</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Bulk Actions Bar */}
          {selectedIds.size > 0 && (() => {
            const selectedRegistrations = registrations.filter(reg => selectedIds.has(reg.id));
            const notYetAttended = selectedRegistrations.filter(reg => !reg.attended).length;
            const alreadyAttended = selectedRegistrations.filter(reg => reg.attended).length;

            return (
              <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="text-blue-600" size={20} />
                    <span className="text-sm font-medium text-slate-800">
                      {selectedIds.size} of {filteredRegistrations.length} selected
                    </span>
                  </div>
                  <span className="text-xs text-slate-600 ml-8">
                    {notYetAttended > 0 && `${notYetAttended} not attended`}
                    {notYetAttended > 0 && alreadyAttended > 0 && ' • '}
                    {alreadyAttended > 0 && `${alreadyAttended} attended`}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={markBulkAttendance}
                    disabled={isMarkingAttendance || notYetAttended === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <UserCheck size={18} />
                    {isMarkingAttendance ? 'Marking...' : notYetAttended === 0 ? 'All Attended' : `Mark ${notYetAttended}`}
                  </button>
                  <button
                    onClick={removeBulkAttendance}
                    disabled={isMarkingAttendance || alreadyAttended === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <UserX size={18} />
                    {isMarkingAttendance ? 'Removing...' : alreadyAttended === 0 ? 'None Attended' : `Remove ${alreadyAttended}`}
                  </button>
                </div>
              </div>
            );
          })()}

          <div className="mb-4 text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-800">{filteredRegistrations.length}</span> registration{filteredRegistrations.length !== 1 ? 's' : ''}
            {activeFilterCount > 0 && <span> (filtered from {registrations.length} total)</span>}
          </div>

          {/* Mobile Card View */}
          <div className="block lg:hidden space-y-3 mb-4">
            {filteredRegistrations.slice(0, displayCount).map((reg) => (
              <div key={reg.id} className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition">
                <div className="flex items-start gap-3 mb-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(reg.id)}
                    onChange={() => toggleSelectOne(reg.id)}
                    className="mt-1 w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-slate-800">{reg.name}</h3>
                      <span className="text-xs text-slate-500">{new Date(reg.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p className="text-slate-600 text-xs truncate">{reg.email}</p>
                      <p className="text-slate-600 text-xs">{reg.mobile}</p>
                      <div className="flex gap-3 flex-wrap">
                        <span className="text-slate-700"><span className="font-medium">Gender:</span> {reg.gender}</span>
                        <span className="text-slate-700"><span className="font-medium">Category:</span> {reg.category_name}</span>
                      </div>
                      <p className="text-slate-700"><span className="font-medium">District:</span> {reg.native_dist}</p>
                      <p className="text-slate-700"><span className="font-medium">Place:</span> {reg.place_town}</p>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          reg.attended ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                        }`}>
                          {reg.attended ? 'Attended' : 'Not Attended'}
                        </span>
                        <button
                          onClick={() => toggleAttendance(reg.id, reg.attended || false)}
                          className={`px-3 py-1 rounded text-xs font-medium transition ${
                            reg.attended
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {reg.attended ? 'Remove' : 'Mark'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto mb-4">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-300">
                  <th className="text-left py-3 px-4 w-12">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filteredRegistrations.length && filteredRegistrations.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                    />
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Mobile</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Gender</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Category</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">District</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Place</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Attended By</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.slice(0, displayCount).map((reg) => (
                  <tr key={reg.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(reg.id)}
                        onChange={() => toggleSelectOne(reg.id)}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      />
                    </td>
                    <td className="py-3 px-4 text-slate-700">{reg.name}</td>
                    <td className="py-3 px-4 text-slate-600 text-sm">{reg.email}</td>
                    <td className="py-3 px-4 text-slate-600 text-sm">{reg.mobile}</td>
                    <td className="py-3 px-4 text-slate-700">{reg.gender}</td>
                    <td className="py-3 px-4 text-slate-700">{reg.category_name}</td>
                    <td className="py-3 px-4 text-slate-700">{reg.native_dist}</td>
                    <td className="py-3 px-4 text-slate-700">{reg.place_town}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                        reg.attended ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        {reg.attended ? 'Attended' : 'Not Attended'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-sm">
                      {reg.attended_by || '-'}
                      {reg.attended_at && (
                        <div className="text-xs text-slate-500">
                          {new Date(reg.attended_at).toLocaleDateString()}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleAttendance(reg.id, reg.attended || false)}
                        className={`px-3 py-1 rounded text-xs font-medium transition whitespace-nowrap ${
                          reg.attended
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {reg.attended ? 'Remove' : 'Mark'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Load More Button */}
          {filteredRegistrations.length > displayCount && (
            <div className="text-center pt-4">
              <button
                onClick={() => setDisplayCount(prev => prev + 20)}
                className="px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition font-medium"
              >
                Load More ({filteredRegistrations.length - displayCount} remaining)
              </button>
            </div>
          )}

          {filteredRegistrations.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-500 text-lg">No registrations found matching your filters.</p>
              <button
                onClick={clearFilters}
                className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
