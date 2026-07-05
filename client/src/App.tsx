import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/admin/LoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ApplicationsPage } from './pages/admin/ApplicationsPage';
import { AnnouncementsAdminPage } from './pages/admin/AnnouncementsAdminPage';
import { EventsAdminPage } from './pages/admin/EventsAdminPage';
import { GalleryAdminPage } from './pages/admin/GalleryAdminPage';
import { ReviewsAdminPage } from './pages/admin/ReviewsAdminPage';
import { ParentsPage } from './pages/admin/ParentsPage';
import { BookingsAdminPage } from './pages/admin/BookingsAdminPage';
import { EnquiriesAdminPage } from './pages/admin/EnquiriesAdminPage';
import { RequireAuth } from './pages/admin/RequireAuth';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="applications" element={<ApplicationsPage />} />
        <Route path="announcements" element={<AnnouncementsAdminPage />} />
        <Route path="events" element={<EventsAdminPage />} />
        <Route path="gallery" element={<GalleryAdminPage />} />
        <Route path="reviews" element={<ReviewsAdminPage />} />
        <Route path="parents" element={<ParentsPage />} />
        <Route path="bookings" element={<BookingsAdminPage />} />
        <Route path="enquiries" element={<EnquiriesAdminPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
