import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import StaffDashboard from '../pages/staff/StaffDashboard';
import TechnicianSchedulePage from '../pages/technician/TechnicianSchedulePage';

export default function DashboardRouter() {
  const { user } = useAuth();

  switch (user?.role) {
    case ROLES.CUSTOMER:
      return <CustomerDashboard />;
    case ROLES.TECHNICIAN:
      return <TechnicianSchedulePage />;
    case ROLES.RECEPTIONIST:
    case ROLES.ADMIN:
    default:
      return <StaffDashboard />;
  }
}
