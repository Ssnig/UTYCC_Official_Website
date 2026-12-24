import { useState, type FormEvent } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { siteApi, ApiError } from '../api/client';

type AlertType = 'success' | 'warning' | 'error';

const DICT = {
  title: { my: 'အကူအညီဌာနသို့ ဆက်သွယ်ရန်', en: 'Contact Support' },
  subtitle: {
    my: 'မေးခွန်းများ သို့မဟုတ် အခက်အခဲများ ရှိပါသလား။ ကျွန်ုပ်တို့ ကူညီရန် အသင့်ရှိပါသည်။',
    en: "Have a question or facing an issue? We're here to help.",
  },
  form_heading: { my: 'မေးမြန်းစုံစမ်းမှု ပေးပို့ရန်', en: 'Submit an Inquiry' },
  full_name: { my: 'အမည်အပြည့်အစုံ', en: 'Full Name' },
  full_name_ph: { my: 'သင့်အမည်အပြည့်အစုံ', en: 'Your Full Name' },
  email: { my: 'အီးမေးလ်', en: 'Email' },
  email_ph: { my: 'yourmail@email.com', en: 'yourmail@email.com' },
  comments_label: { my: 'သင့်အခက်အခဲ သို့မဟုတ် မေးခွန်းကို ရေးသားပါ', en: 'Please describe your issue' },
  comments_ph: { my: 'အသေးစိတ်ကို တတ်နိုင်သမျှ ရေးသားပေးပါ...', en: 'Please provide as much detail as possible...' },
  submit_btn: { my: 'မက်ဆေ့ချ် ပေးပို့ရန်', en: 'Send Message' },
  sending: { my: 'ပေးပို့နေသည်...', en: 'Sending...' },
  required_err: { my: 'လိုအပ်သော အချက်အလက်အားလုံးကို ဖြည့်စွက်ပါ။', en: 'Please fill out all required fields.' },
  email_err: { my: 'မှန်ကန်သော အီးမေးလ်လိပ်စာကို ထည့်သွင်းပါ။', en: 'Please provide a valid email address.' },
  success_msg: {
    my: 'ကျေးဇူးတင်ပါသည်! သင့်မေးမြန်းမှုကို လက်ခံရရှိပါပြီ။ မကြာမီ ပြန်လည်ဆက်သွယ်ပေးပါမည်။',
    en: 'Thank you! Your inquiry has been submitted. We will get back to you shortly.',
  },
  generic_err: { my: 'ပေးပို့ရာတွင် အမှားအယွင်း ဖြစ်ပွားခဲ့သည်။ ထပ်မံကြိုးစားကြည့်ပါ။', en: 'Could not send your message. Please try again later.' },
};

export default function FeedbackPage() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comments, setComments] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: AlertType; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedComments = comments.trim();

    if (!trimmedName || !trimmedEmail || !trimmedComments) {
      setAlert({ type: 'warning', text: t('required_err', DICT) });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAlert({ type: 'warning', text: t('email_err', DICT) });
      return;
    }

    setSubmitting(true);
    setAlert(null);
    try {
      await siteApi.submitFeedback({
        name: trimmedName,
        email: trimmedEmail,
        comments: trimmedComments,
        website,
      });
      setAlert({ type: 'success', text: t('success_msg', DICT) });
      setName('');
      setEmail('');
      setComments('');
    } catch (err: unknown) {
      setAlert({
        type: 'error',
        text: err instanceof ApiError ? err.message : t('generic_err', DICT),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const alertStyles: Record<AlertType, { box: string; icon: string }> = {
    success: { box: 'bg-green-100 border border-green-400 text-green-700', icon: 'fa-solid fa-circle-check fa-lg mr-3' },
    warning: { box: 'bg-yellow-100 border border-yellow-400 text-yellow-700', icon: 'fa-solid fa-triangle-exclamation fa-lg mr-3' },
    error: { box: 'bg-red-100 border border-red-400 text-red-700', icon: 'fa-solid fa-circle-xmark fa-lg mr-3' },
  };

  return (
    <div className="bg-gradient-to-br from-gray-100 to-blue-100 min-h-screen font-sans py-4 px-4">
      <header className="text-center mb-12 py-10">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-3">{t('title', DICT)}</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('subtitle', DICT)}</p>
      </header>

      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-3xl mx-auto mb-16">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">{t('form_heading', DICT)}</h2>

        {alert && (
          <div className={`${alertStyles[alert.type].box} font-bold px-4 py-3 rounded-md shadow-lg flex items-center justify-between mb-6`} role="alert">
            <div className="flex items-center">
              <i className={alertStyles[alert.type].icon} />
              <span>{alert.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setAlert(null)}
              className="-mr-1 ml-2 p-1 rounded-md hover:bg-white/30 transition"
              aria-label="Dismiss alert"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Honeypot field */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={e => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              {t('full_name', DICT)}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <i className="fa-solid fa-user text-gray-400" />
              </div>
              <input
                type="text"
                id="name"
                name="name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                placeholder={t('full_name_ph', DICT)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              {t('email', DICT)}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <i className="fa-solid fa-envelope text-gray-400" />
              </div>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                placeholder={t('email_ph', DICT)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="comments" className="block text-sm font-medium text-gray-700 mb-1">
              {t('comments_label', DICT)}
            </label>
            <textarea
              id="comments"
              name="comments"
              rows={5}
              value={comments}
              onChange={e => setComments(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
              placeholder={t('comments_ph', DICT)}
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center transform hover:scale-105"
            >
              <span className="flex items-center">
                <i className="fa-solid fa-paper-plane mr-2" />
                {submitting ? t('sending', DICT) : t('submit_btn', DICT)}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
