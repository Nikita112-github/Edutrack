import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import StudentList from './pages/StudentList';
import AddStudent from './pages/AddStudent';
import EditStudent from './pages/EditStudent';
import StudentDetail from './pages/StudentDetail';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/students" replace />} />
        <Route path="/students" element={<StudentList />} />
        <Route path="/students/new" element={<AddStudent />} />
        <Route path="/students/:id" element={<StudentDetail />} />
        <Route path="/students/:id/edit" element={<EditStudent />} />
        <Route path="*" element={<Navigate to="/students" replace />} />
      </Routes>
    </Layout>
  );
}
