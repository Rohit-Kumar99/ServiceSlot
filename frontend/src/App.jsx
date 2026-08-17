import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute, { PublicRoute } from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { ROLES } from './utils/constants';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardRouter from './pages/DashboardRouter';
import AppointmentsRouter from './pages/AppointmentsRouter';

import ServicesPage from './pages/customer/ServicesPage';
import BookAppointmentPage from './pages/customer/BookAppointmentPage';
import DevicesPage from './pages/customer/DevicesPage';
import ProfilePage from './pages/customer/ProfilePage';

import QueuePage from './pages/staff/QueuePage';
import CustomersPage from './pages/staff/CustomersPage';
import CustomerDetailPage from './pages/staff/CustomerDetailPage';
import WalkInPage from './pages/staff/WalkInPage';

import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminTechniciansPage from './pages/admin/AdminTechniciansPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminSchedulePage from './pages/admin/AdminSchedulePage';

const staffRoles = [ROLES.RECEPTIONIST, ROLES.ADMIN];
const adminRoles = [ROLES.ADMIN];
const customerRoles = [ROLES.CUSTOMER];

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardRouter />} />
              <Route path="/appointments" element={<AppointmentsRouter />} />

              <Route element={<ProtectedRoute allowedRoles={customerRoles} />}>
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/book" element={<BookAppointmentPage />} />
                <Route path="/devices" element={<DevicesPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={staffRoles} />}>
                <Route path="/queue" element={<QueuePage />} />
                <Route path="/customers" element={<CustomersPage />} />
                <Route path="/customers/:id" element={<CustomerDetailPage />} />
                <Route path="/walk-in" element={<WalkInPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={adminRoles} />}>
                <Route path="/admin/services" element={<AdminServicesPage />} />
                <Route path="/admin/technicians" element={<AdminTechniciansPage />} />
                <Route path="/admin/technicians/:id/schedule" element={<AdminSchedulePage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
