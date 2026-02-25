import { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const ROLES = {
  ADMIN: 'Admin',
  INSTRUCTOR: 'Instructor',
  STUDENT: 'Student',
  CONTENT_CREATOR: 'Content Creator',
};

const ROLE_COLORS = {
  Admin: { bg: 'rgba(239,68,68,0.15)', color: '#f87171', border: 'rgba(239,68,68,0.3)' },
  Instructor: { bg: 'rgba(108,99,255,0.15)', color: '#a78bfa', border: 'rgba(108,99,255,0.3)' },
  Student: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.3)' },
  'Content Creator': { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
};

export const COURSE_THUMBS = [
  { gradient: 'linear-gradient(135deg, #667eea, #764ba2)', icon: '💻' },
  { gradient: 'linear-gradient(135deg, #f093fb, #f5576c)', icon: '🎨' },
  { gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)', icon: '📊' },
  { gradient: 'linear-gradient(135deg, #43e97b, #38f9d7)', icon: '🔬' },
  { gradient: 'linear-gradient(135deg, #fa709a, #fee140)', icon: '📐' },
  { gradient: 'linear-gradient(135deg, #a18cd1, #fbc2eb)', icon: '🤖' },
  { gradient: 'linear-gradient(135deg, #ffecd2, #fcb69f)', icon: '📸' },
  { gradient: 'linear-gradient(135deg, #a1c4fd, #c2e9fb)', icon: '📱' },
];

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [enrollments, setEnrollments] = useState({});
  const [notifications, setNotifications] = useState([]);
  // contentItems: materials created by Content Creators
  const [contentItems, setContentItems] = useState([]);

  // ── AUTH ──────────────────────────────────────────────────────────────────

  const login = (email, password) => {
    const found = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) {
      const emailExists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!emailExists) return { error: 'No account found with that email address.' };
      return { error: 'Incorrect password. Please try again.' };
    }
    if (found.status === 'inactive') return { error: 'Your account is deactivated. Please contact support.' };
    setCurrentUser(found);
    return { user: found };
  };

  const register = ({ name, email, password, role }) => {
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { error: 'An account with this email already exists. Please sign in.' };
    }
    const initials = name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role,
      initials,
      joined: new Date().toISOString().split('T')[0],
      status: 'active',
      courses: 0,
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { user: newUser };
  };

  const logout = () => setCurrentUser(null);

  // ── COURSES ───────────────────────────────────────────────────────────────
  // Only Instructors can create/edit courses. createdBy = instructor id.

  const addCourse = (courseData) => {
    const newCourse = {
      ...courseData,
      id: Date.now(),
      students: 0,
      rating: 0,
      createdBy: currentUser.id,
      createdByName: currentUser.name,
      thumb: COURSE_THUMBS[courses.length % COURSE_THUMBS.length],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCourses(prev => [newCourse, ...prev]);
    return newCourse;
  };

  const updateCourse = (id, updates) =>
    setCourses(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));

  // Only Admin can delete courses (cascade)
  const deleteCourse = (id) => {
    setCourses(prev => prev.filter(c => c.id !== id));
    const affectedAssignmentIds = assignments.filter(a => a.courseId === id).map(a => a.id);
    setAssignments(prev => prev.filter(a => a.courseId !== id));
    setSubmissions(prev => prev.filter(s => !affectedAssignmentIds.includes(s.assignmentId)));
    setEnrollments(prev => { const e = { ...prev }; delete e[id]; return e; });
    setContentItems(prev => prev.filter(ci => ci.courseId !== id));
  };

  // ── SCOPED VIEWS ──────────────────────────────────────────────────────────

  /** Courses an Instructor created */
  const getInstructorCourses = (instructorId) => courses.filter(c => c.createdBy === instructorId);

  /** All published courses — visible to Students, Content Creators, and Admins */
  const getPublishedCourses = () => courses.filter(c => c.status === 'published');

  /** Courses a student is enrolled in */
  const getEnrolledCourses = (studentId) =>
    courses.filter(c => (enrollments[c.id] || []).includes(studentId));

  /** Assignments an Instructor can manage: only for their own courses */
  const getInstructorAssignments = (instructorId) => {
    const myCourseIds = new Set(getInstructorCourses(instructorId).map(c => c.id));
    return assignments.filter(a => myCourseIds.has(a.courseId));
  };

  /** Assignments visible to a student: only for enrolled courses */
  const getStudentAssignments = (studentId) => {
    const enrolledIds = new Set(getEnrolledCourses(studentId).map(c => c.id));
    return assignments.filter(a => enrolledIds.has(a.courseId));
  };

  /** Submissions visible to an instructor: only for their course assignments */
  const getInstructorSubmissions = (instructorId) => {
    const myAssignmentIds = new Set(getInstructorAssignments(instructorId).map(a => a.id));
    return submissions.filter(s => myAssignmentIds.has(s.assignmentId));
  };

  // ── ENROLLMENTS ───────────────────────────────────────────────────────────

  const enrollStudent = (userId, courseId) => {
    if ((enrollments[courseId] || []).includes(userId)) return;
    setEnrollments(prev => ({
      ...prev,
      [courseId]: [...(prev[courseId] || []), userId],
    }));
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, students: (c.students || 0) + 1 } : c));
  };

  const isEnrolled = (userId, courseId) =>
    !!(enrollments[courseId] || []).includes(userId);

  // ── ASSIGNMENTS ───────────────────────────────────────────────────────────
  // Only Instructors can add/delete assignments

  const addAssignment = ({ title, courseId, dueDate, maxScore, description }) => {
    const course = courses.find(c => c.id === Number(courseId));
    const newAssignment = {
      id: Date.now(),
      title,
      courseId: Number(courseId),
      courseName: course?.title || '',
      createdBy: currentUser.id,
      dueDate,
      maxScore: Number(maxScore) || 100,
      description: description || '',
      submissions: 0,
      graded: 0,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setAssignments(prev => [newAssignment, ...prev]);
    return newAssignment;
  };

  const deleteAssignment = (id) => {
    setAssignments(prev => prev.filter(a => a.id !== id));
    setSubmissions(prev => prev.filter(s => s.assignmentId !== id));
  };

  // ── SUBMISSIONS ───────────────────────────────────────────────────────────

  const submitAssignment = (assignmentId, studentId, studentName, studentInitials, answer) => {
    if (submissions.find(s => s.assignmentId === assignmentId && s.studentId === studentId)) {
      return { error: 'You have already submitted this assignment.' };
    }
    const assignment = assignments.find(a => a.id === assignmentId);
    const newSub = {
      id: Date.now(),
      assignmentId,
      studentId,
      studentName,
      studentInitials,
      assignmentTitle: assignment?.title || '',
      courseName: assignment?.courseName || '',
      courseId: assignment?.courseId,
      answer: answer || '',
      submittedAt: new Date().toISOString().split('T')[0],
      score: null,
      feedback: '',
      status: 'pending',
    };
    setSubmissions(prev => [newSub, ...prev]);
    setAssignments(prev =>
      prev.map(a => a.id === assignmentId ? { ...a, submissions: a.submissions + 1 } : a)
    );
    return { submission: newSub };
  };

  const gradeSubmission = (id, score, feedback) => {
    const sub = submissions.find(s => s.id === id);
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, score, feedback, status: 'graded' } : s));
    if (sub && sub.status !== 'graded') {
      setAssignments(prev =>
        prev.map(a => a.id === sub.assignmentId ? { ...a, graded: a.graded + 1 } : a)
      );
    }
  };

  // ── USERS (admin: manage all) ──────────────────────────────────────────────

  const addUser = (user) => setUsers(prev => [{
    ...user,
    id: Date.now(),
    initials: user.name.split(' ').map(n => n[0]).join('').toUpperCase(),
    status: 'active',
    courses: 0,
  }, ...prev]);
  const updateUser = (id, updates) => setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
  const deleteUser = (id) => setUsers(prev => prev.filter(u => u.id !== id));

  // ── CONTENT ITEMS (Content Creator) ───────────────────────────────────────

  const addContent = (item) => {
    const newItem = {
      ...item,
      id: Date.now(),
      createdBy: currentUser.id,
      createdByName: currentUser.name,
      views: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setContentItems(prev => [newItem, ...prev]);
    return newItem;
  };

  const updateContent = (id, updates) =>
    setContentItems(prev => prev.map(ci => ci.id === id ? { ...ci, ...updates } : ci));

  const deleteContent = (id) =>
    setContentItems(prev => prev.filter(ci => ci.id !== id));

  // ── ANNOUNCEMENTS ─────────────────────────────────────────────────────────

  const addAnnouncement = (ann) => setAnnouncements(prev => [{
    ...ann,
    id: Date.now(),
    author: currentUser?.name,
    role: currentUser?.role,
    date: new Date().toISOString().split('T')[0],
  }, ...prev]);

  return (
    <AppContext.Provider value={{
      // auth
      currentUser, login, register, logout,
      // users
      users, addUser, updateUser, deleteUser,
      // courses
      courses, addCourse, updateCourse, deleteCourse,
      getInstructorCourses, getPublishedCourses, getEnrolledCourses,
      // enrollments
      enrollments, enrollStudent, isEnrolled,
      // assignments
      assignments, addAssignment, deleteAssignment,
      getInstructorAssignments, getStudentAssignments,
      // submissions
      submissions, submitAssignment, gradeSubmission,
      getInstructorSubmissions,
      // content items
      contentItems, addContent, updateContent, deleteContent,
      // announcements
      announcements, addAnnouncement,
      // notifications
      notifications, setNotifications,
      // constants
      ROLE_COLORS, COURSE_THUMBS,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
export { ROLE_COLORS };
