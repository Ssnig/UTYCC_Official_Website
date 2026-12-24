import { useEffect, useState, type FormEvent } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { siteApi, ApiError } from '../api/client';

interface ExamResultItem {
  id: number;
  year: string;
  semester: string;
  major: string;
  image_path: string;
  uploaded_at: string;
}

interface FilterOptions {
  years: string[];
  semesters: string[];
  majors: string[];
}

const DICT = {
  exam_result: { my: 'ကျောင်းသား စာမေးပွဲ ရလဒ်များ', en: 'Student Exam Results' },
  yr: { my: 'စာသင်နှစ်', en: 'Year' },
  yrs: { my: 'စာသင်နှစ် ရွေးချယ်ပါ', en: 'Select Year' },
  firsty: { my: 'ပထမနှစ်', en: '1st Year' },
  secondy: { my: 'ဒုတိယနှစ်', en: '2nd Year' },
  thirdy: { my: 'တတိယနှစ်', en: '3rd Year' },
  fourthy: { my: 'စတုတ္ထနှစ်', en: '4th Year' },
  fifthy: { my: 'ပဉ္စမနှစ်', en: '5th Year' },
  sixthy: { my: 'နောက်ဆုံးနှစ်', en: 'Final Year' },
  sem: { my: 'သင်တန်း', en: 'Semester' },
  sems: { my: 'သင်တန်း ရွေးချယ်ပါ', en: 'Select Semester' },
  firsts: { my: 'ပထမသင်တန်း', en: '1st Semester' },
  seconds: { my: 'ဒုတိယသင်တန်း', en: '2nd Semester' },
  major: { my: 'အထူးပြုဘာသာရပ်', en: 'Major' },
  maj: { my: 'အထူးပြုဘာသာရပ် ရွေးချယ်ပါ', en: 'Select Major' },
  ist: { my: 'သတင်းအချက်အလက် သိပ္ပံနှင့် နည်းပညာ', en: 'IST' },
  ce: { my: 'ကွန်ပျူတာ အင်ဂျင်နီယာ', en: 'CE' },
  ece: { my: 'အီလက်ထရောနစ် အင်ဂျင်နီယာ', en: 'ECE' },
  pre: { my: 'တိကျစက်မှု အင်ဂျင်နီယာ', en: 'PRE' },
  ame: { my: 'အဆင့်မြင့် ဒြပ်ပစ္စည်း အင်ဂျင်နီယာ', en: 'AME' },
  sh_re: { my: 'ရလဒ် ပြပါ', en: 'Show Results' },
  select_all: { my: 'ရလဒ်များကြည့်ရှုရန် စာသင်နှစ်၊ သင်တန်းနှင့် အထူးပြုဘာသာရပ်အားလုံးကို ရွေးချယ်ပါ။', en: 'Please select all fields (Year, Semester, and Major) to view the results.' },
  no_results: { my: 'ရွေးချယ်ထားသော အချက်အလက်များအတွက် စာမေးပွဲရလဒ် မတွေ့ရှိပါ။', en: 'No exam result found for the selected criteria.' },
  found_prefix: { my: 'တွေ့ရှိသော စာမေးပွဲရလဒ်များ', en: 'Exam Results Found' },
  images_unit: { my: 'ပုံ', en: 'images' },
  save: { my: 'သိမ်းဆည်းရန်', en: 'Save' },
  fetch_error: { my: 'စာမေးပွဲရလဒ်များကို ရယူ၍မရပါ။', en: 'Unable to fetch exam results.' },
};

const YEAR_OPTIONS = [
  { value: '1', key: 'firsty' },
  { value: '2', key: 'secondy' },
  { value: '3', key: 'thirdy' },
  { value: '4', key: 'fourthy' },
  { value: '5', key: 'fifthy' },
  { value: '6', key: 'sixthy' },
];

const SEMESTER_OPTIONS = [
  { value: '1', key: 'firsts' },
  { value: '2', key: 'seconds' },
];

const MAJOR_OPTIONS = [
  { value: 'IST', key: 'ist' },
  { value: 'CE', key: 'ce' },
  { value: 'ECE', key: 'ece' },
  { value: 'PRE', key: 'pre' },
  { value: 'AME', key: 'ame' },
];

export default function ExamResultsPage() {
  const { t } = useLanguage();
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');
  const [major, setMajor] = useState('');
  const [filters, setFilters] = useState<FilterOptions | null>(null);
  const [results, setResults] = useState<ExamResultItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalImage, setModalImage] = useState<string | null>(null);

  useEffect(() => {
    siteApi.examResultFilters()
      .then((res: FilterOptions) => setFilters(res))
      .catch(() => { /* fallback to static options */ });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationMsg('');
    setErrorMsg('');

    if (!year || !semester || !major) {
      setResults(null);
      setValidationMsg(t('select_all', DICT));
      return;
    }

    setLoading(true);
    try {
      const res = await siteApi.examResults({ year, semester, major });
      setResults(res.results ?? []);
    } catch (err: unknown) {
      setResults(null);
      setErrorMsg(err instanceof ApiError ? err.message : t('fetch_error', DICT));
    } finally {
      setLoading(false);
    }
  };

  const yearChoices = filters?.years?.length
    ? YEAR_OPTIONS.filter(o => filters.years.includes(o.value))
    : YEAR_OPTIONS;
  const semesterChoices = filters?.semesters?.length
    ? SEMESTER_OPTIONS.filter(o => filters.semesters.includes(o.value))
    : SEMESTER_OPTIONS;
  const majorChoices = filters?.majors?.length
    ? MAJOR_OPTIONS.filter(o => filters.majors.includes(o.value))
    : MAJOR_OPTIONS;

  return (
    <>
      <div className="container mx-auto px-6 py-12">
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12 max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800 text-center mb-6">
            {t('exam_result', DICT)}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div>
                <label className="block text-gray-700 font-semibold mb-2" htmlFor="year">
                  {t('yr', DICT)}
                </label>
                <select
                  name="year"
                  id="year"
                  value={year}
                  onChange={e => setYear(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">{t('yrs', DICT)}</option>
                  {(yearChoices.length ? yearChoices : YEAR_OPTIONS).map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.key, DICT)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2" htmlFor="semester">
                  {t('sem', DICT)}
                </label>
                <select
                  name="semester"
                  id="semester"
                  value={semester}
                  onChange={e => setSemester(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">{t('sems', DICT)}</option>
                  {(semesterChoices.length ? semesterChoices : SEMESTER_OPTIONS).map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.key, DICT)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2" htmlFor="major">
                  {t('major', DICT)}
                </label>
                <select
                  name="major"
                  id="major"
                  value={major}
                  onChange={e => setMajor(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">{t('maj', DICT)}</option>
                  {(majorChoices.length ? majorChoices : MAJOR_OPTIONS).map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.key, DICT)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 text-center">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 px-8 rounded-lg shadow-md transition-transform transform hover:scale-105"
              >
                {t('sh_re', DICT)}
              </button>
            </div>
          </form>

          <div className="mt-8">
            {loading && (
              <div className="flex justify-center py-8">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
              </div>
            )}

            {validationMsg && (
              <div className="bg-blue-100 p-4 rounded-lg shadow-inner text-center text-blue-800 border border-blue-300">
                <p className="font-semibold">{validationMsg}</p>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-100 p-4 rounded-lg shadow-inner text-center text-red-800 border border-red-300">
                <p className="font-semibold">{errorMsg}</p>
              </div>
            )}

            {!loading && results !== null && results.length === 0 && (
              <div className="bg-yellow-100 p-4 rounded-lg shadow-inner text-center text-yellow-800 border border-yellow-300">
                <p className="font-semibold">{t('no_results', DICT)}</p>
              </div>
            )}

            {!loading && results !== null && results.length > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg shadow-inner">
                <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                  {t('found_prefix', DICT)} ({results.length} {t('images_unit', DICT)})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.map(item => (
                    <div key={item.id} className="relative group border rounded-lg overflow-hidden shadow-sm">
                      <img
                        src={item.image_path}
                        alt="Exam Result"
                        className="w-full h-auto cursor-pointer result-image transition-transform transform group-hover:scale-105"
                        onClick={() => setModalImage(item.image_path)}
                        loading="lazy"
                      />
                      <a
                        href={item.image_path}
                        download
                        className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs font-bold py-1.5 px-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        {t('save', DICT)}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {modalImage && (
        <div
          id="imageModal"
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-[999] transition-opacity duration-300"
          onClick={e => { if (e.target === e.currentTarget) setModalImage(null); }}
        >
          <div className="relative bg-white p-2 rounded-lg max-w-4xl max-h-full">
            <img id="modalImage" src={modalImage} alt="Enlarged Exam Result" className="max-w-full max-h-[90vh] object-contain" />
            <button
              type="button"
              id="closeModal"
              onClick={() => setModalImage(null)}
              aria-label="Close modal"
              className="absolute -top-3 -right-3 text-white bg-gray-800 rounded-full p-1.5 hover:bg-red-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
