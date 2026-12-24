import { Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import './register.css';

export default function RegisterLanding() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8">
          <Link
            to="/register/new"
            className="group bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center hover:border-blue-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
              <svg className="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-blue-900 mb-2">ကျောင်းသား/သူအသစ်များ</h2>
            <p className="text-gray-600 mb-6">New Students — verify your pre-approved enrollment details to begin registration.</p>
            <span className="inline-block px-6 py-3 bg-blue-800 text-white font-bold rounded-full group-hover:bg-blue-700 transition">Start Registration</span>
          </Link>

          <Link
            to="/register/returning"
            className="group bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center hover:border-blue-500 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
              <svg className="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-blue-900 mb-2">လက်ရှိကျောင်းသား/သူများ</h2>
            <p className="text-gray-600 mb-6">Current / Returning Students — verify your existing record to enroll for the next year.</p>
            <span className="inline-block px-6 py-3 bg-blue-800 text-white font-bold rounded-full group-hover:bg-blue-700 transition">Verify & Enroll</span>
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
