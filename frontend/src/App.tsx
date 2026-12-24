import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import PublicLayout from './components/PublicLayout';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ActivityPage from './pages/ActivityPage';
import FaqsPage from './pages/FaqsPage';
import RandrPage from './pages/RandrPage';
import TermsPage from './pages/TermsPage';
import DataProtectionPage from './pages/DataProtectionPage';
import DevTeamPage from './pages/DevTeamPage';
import ExamResultsPage from './pages/ExamResultsPage';
import FeedbackPage from './pages/FeedbackPage';

import ISTMajorPage from './pages/majors/ISTMajorPage';
import CEMajorPage from './pages/majors/CEMajorPage';
import EceMajorPage from './pages/majors/EceMajorPage';
import PreMajorPage from './pages/majors/PreMajorPage';
import AmeMajorPage from './pages/majors/AmeMajorPage';

import RegisterLanding from './register/RegisterLanding';
import VerifyNewPage from './register/VerifyNewPage';
import VerifyReturningPage from './register/VerifyReturningPage';
import PersonalInfoPage from './register/PersonalInfoPage';
import PreferencesPage from './register/PreferencesPage';
import AccommodationPage from './register/AccommodationPage';
import HostelPhotoPage from './register/HostelPhotoPage';
import DocumentsPage from './register/DocumentsPage';
import PaymentGuidePage from './register/PaymentGuidePage';
import ReviewPage from './register/ReviewPage';

import AdminLoginPage from './admin/AdminLoginPage';
import AdminLayout from './admin/AdminLayout';
import DashboardPage from './admin/DashboardPage';
import StudentsPage from './admin/StudentsPage';
import ResultsPage from './admin/ResultsPage';
import StatsPage from './admin/StatsPage';
import PreApprovedPage from './admin/PreApprovedPage';
import SupportPage from './admin/SupportPage';
import SettingsPage from './admin/SettingsPage';
import ActivitiesPage from './admin/ActivitiesPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          {/* Public pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/randr" element={<RandrPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/data-protection" element={<DataProtectionPage />} />
            <Route path="/dev-team" element={<DevTeamPage />} />
            <Route path="/exam-results" element={<ExamResultsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/majors/ist" element={<ISTMajorPage />} />
            <Route path="/majors/ce" element={<CEMajorPage />} />
            <Route path="/majors/ece" element={<EceMajorPage />} />
            <Route path="/majors/pre" element={<PreMajorPage />} />
            <Route path="/majors/ame" element={<AmeMajorPage />} />

            {/* Registration wizard */}
            <Route path="/register" element={<RegisterLanding />} />
            <Route path="/register/new" element={<VerifyNewPage />} />
            <Route path="/register/returning" element={<VerifyReturningPage />} />
            <Route path="/register/draft/:id/personal" element={<PersonalInfoPage />} />
            <Route path="/register/draft/:id/preferences" element={<PreferencesPage />} />
            <Route path="/register/draft/:id/accommodation" element={<AccommodationPage />} />
            <Route path="/register/draft/:id/hostel" element={<HostelPhotoPage />} />
            <Route path="/register/draft/:id/documents" element={<DocumentsPage />} />
            <Route path="/register/draft/:id/payment-guide" element={<PaymentGuidePage />} />
            <Route path="/register/draft/:id/review" element={<ReviewPage />} />
          </Route>

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="results" element={<ResultsPage />} />
            <Route path="stats" element={<StatsPage />} />
            <Route path="pre-approved" element={<PreApprovedPage />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="activities" element={<ActivitiesPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
