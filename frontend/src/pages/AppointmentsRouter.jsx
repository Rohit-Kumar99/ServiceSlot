import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';
import CustomerAppointmentsPage from './customer/AppointmentsPage';
import StaffAppointmentsPage from './staff/StaffAppointmentsPage';

export default function AppointmentsRouter() {
  const { user } = useAuth();

  if (user?.role === ROLES.CUSTOMER) {
    return <CustomerAppointmentsPage />;
  }

  return <StaffAppointmentsPage />;
}
