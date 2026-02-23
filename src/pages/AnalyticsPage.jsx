import { useApp, ROLES } from '../context/AppContext';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { TrendingUp, Users, BookMarked, Star, Award, Clock, Target, Zap } from 'lucide-react';

const MONTHLY_DATA = [
    { month: 'Sep', enrollments: 120, completions: 45, revenue: 8400 },
    { month: 'Oct', enrollments: 245, completions: 92, revenue: 17150 },
    { month: 'Nov', enrollments: 380, completions: 148, revenue: 26600 },
    { month: 'Dec', enrollments: 520, completions: 210, revenue: 36400 },
    { month: 'Jan', enrollments: 710, completions: 285, revenue: 49700 },
    { month: 'Feb', enrollments: 890, completions: 342, revenue: 62300 },
];

const STUDENT_PROGRESS = [
    { subject: 'Assignments', score: 87 },
    { subject: 'Quizzes', score: 92 },
    { subject: 'Projects', score: 78 },
    { subject: 'Participation', score: 95 },
    { subject: 'Tests', score: 83 },
];

const CONTENT_STATS = [
    { type: 'Videos', count: 234, views: 12800 },
    { type: 'Articles', count: 156, views: 8900 },
    { type: 'Quizzes', count: 89, views: 6700 },
    { type: 'Resources', count: 312, views: 15400 },
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-light)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
            {payload.map(p => (
                <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {typeof p.value === 'number' && p.value > 1000 ? `$${p.value.toLocaleString()}` : p.value}</div>
            ))}
        </div>
    );
};

function MetricsCard({ icon, label, value, sub, color }) {
    return (
        <div className="stat-card">
            <div className="stat-icon" style={{ background: `${color}20`, color }}>{icon}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
            {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{sub}</div>}
        </div>
    );
}

function AdminAnalytics() {
    return (
        <div className="animate-fadeIn">
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
                <MetricsCard icon={<Users size={22} />} label="Total Users" value="8" sub="↑ 12% this month" color="#6c63ff" />
                <MetricsCard icon={<BookMarked size={22} />} label="Active Courses" value="6" sub="2 in review" color="#06b6d4" />
                <MetricsCard icon={<TrendingUp size={22} />} label="Monthly Revenue" value="$62.3K" sub="↑ 25% growth" color="#10b981" />
                <MetricsCard icon={<Award size={22} />} label="Completion Rate" value="78%" sub="Industry avg 65%" color="#f59e0b" />
            </div>

            <div className="grid-2" style={{ marginBottom: 24 }}>
                <div className="card">
                    <div style={{ fontWeight: 600, marginBottom: 20 }}>Enrollment & Revenue Trends</div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={MONTHLY_DATA}>
                            <defs>
                                <linearGradient id="analEnroll" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="analRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="month" tick={{ fill: '#6366a0', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#6366a0', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="enrollments" stroke="#6c63ff" fill="url(#analEnroll)" strokeWidth={2} dot={false} name="Enrollments" />
                            <Area type="monotone" dataKey="completions" stroke="#10b981" fill="url(#analRev)" strokeWidth={2} dot={false} name="Completions" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div className="card">
                    <div style={{ fontWeight: 600, marginBottom: 20 }}>Monthly Revenue</div>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={MONTHLY_DATA}>
                            <XAxis dataKey="month" tick={{ fill: '#6366a0', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#6366a0', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="revenue" fill="#6c63ff" radius={[4, 4, 0, 0]} name="Revenue ($)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card">
                <div style={{ fontWeight: 600, marginBottom: 16 }}>Content Performance</div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ minWidth: 500 }}>
                        <thead>
                            <tr>
                                <th>Content Type</th>
                                <th>Items</th>
                                <th>Total Views</th>
                                <th>Avg. Views/Item</th>
                                <th>Performance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {CONTENT_STATS.map(s => (
                                <tr key={s.type}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.type}</td>
                                    <td>{s.count}</td>
                                    <td>{s.views.toLocaleString()}</td>
                                    <td>{Math.round(s.views / s.count)}</td>
                                    <td style={{ width: 160 }}>
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{ width: `${(s.views / 16000) * 100}%` }} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StudentAnalytics() {
    return (
        <div className="animate-fadeIn">
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
                <MetricsCard icon={<Clock size={22} />} label="Hours Studied" value="124h" sub="This semester" color="#6c63ff" />
                <MetricsCard icon={<Target size={22} />} label="Avg Score" value="87%" sub="Above class avg" color="#10b981" />
                <MetricsCard icon={<Zap size={22} />} label="Streak" value="12 days" sub="Keep it up!" color="#f59e0b" />
                <MetricsCard icon={<Award size={22} />} label="Certificates" value="3" sub="2 pending" color="#06b6d4" />
            </div>

            <div className="grid-2" style={{ marginBottom: 24 }}>
                <div className="card">
                    <div style={{ fontWeight: 600, marginBottom: 20 }}>Academic Performance</div>
                    <ResponsiveContainer width="100%" height={220}>
                        <RadarChart data={STUDENT_PROGRESS}>
                            <PolarGrid stroke="var(--border-light)" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#6366a0', fontSize: 12 }} />
                            <PolarRadiusAxis tick={{ fill: '#6366a0', fontSize: 10 }} domain={[0, 100]} />
                            <Radar name="Score" dataKey="score" stroke="#6c63ff" fill="#6c63ff" fillOpacity={0.3} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <div className="card">
                    <div style={{ fontWeight: 600, marginBottom: 20 }}>Weekly Study Hours</div>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={[
                            { day: 'Mon', hours: 2 }, { day: 'Tue', hours: 4 }, { day: 'Wed', hours: 3 },
                            { day: 'Thu', hours: 5 }, { day: 'Fri', hours: 6 }, { day: 'Sat', hours: 8 }, { day: 'Sun', hours: 3 }
                        ]}>
                            <XAxis dataKey="day" tick={{ fill: '#6366a0', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#6366a0', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip />
                            <Bar dataKey="hours" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card">
                <div style={{ fontWeight: 600, marginBottom: 16 }}>Course Progress</div>
                {[
                    { course: 'Full-Stack Web Development', progress: 65, grade: 'A-' },
                    { course: 'UI/UX Design Masterclass', progress: 42, grade: 'B+' },
                    { course: 'Data Science & Machine Learning', progress: 28, grade: 'B' },
                    { course: 'Advanced Mathematics', progress: 85, grade: 'A' },
                ].map(c => (
                    <div key={c.course} style={{ padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{c.course}</div>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.progress}%</span>
                                <span className="badge badge-success"><Star size={10} /> {c.grade}</span>
                            </div>
                        </div>
                        <div className="progress-bar"><div className="progress-fill" style={{ width: `${c.progress}%` }} /></div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function AnalyticsPage() {
    const { currentUser } = useApp();

    if (currentUser.role === ROLES.STUDENT) return (
        <div className="animate-fadeIn">
            <div className="page-header"><div className="page-title">My Progress</div><div className="page-subtitle">Track your learning journey</div></div>
            <StudentAnalytics />
        </div>
    );

    // Admin, Instructor, Content Creator all see platform-level analytics
    const title = currentUser.role === ROLES.INSTRUCTOR ? 'Teaching Analytics' : 'Analytics';
    const subtitle = currentUser.role === ROLES.INSTRUCTOR ? 'Platform-wide performance insights' : 'Platform performance insights';

    return (
        <div className="animate-fadeIn">
            <div className="page-header"><div className="page-title">{title}</div><div className="page-subtitle">{subtitle}</div></div>
            <AdminAnalytics />
        </div>
    );
}
