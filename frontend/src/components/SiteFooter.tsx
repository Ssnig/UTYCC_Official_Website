import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const FOOTER_DICT = {
  footer_faculties_title: { my: 'မဟာဌာနများ', en: 'Faculties' },
  footer_quick_links_title: { my: 'အသုံးဝင်သောလင့်များ', en: 'Quick Links' },
  footer_follow_title: { my: 'Follow Us', en: 'Follow Us' },
  footer_faculty_ist: { my: 'သတင်းအချက်အလက် သိပ္ပံနှင့် နည်းပညာ', en: 'Information Science Technology' },
  footer_faculty_ce: { my: 'ကွန်ပျူတာ အင်ဂျင်နီယာ', en: 'Computer Engineering' },
  footer_faculty_ece: { my: 'အီလက်ထရောနစ် အင်ဂျင်နီယာ', en: 'Electronics Engineering' },
  footer_faculty_pre: { my: 'တိကျစက်မှု အင်ဂျင်နီယာ', en: 'Precision Engineering' },
  footer_faculty_ame: { my: 'အဆင့်မြင့် ဒြပ်ပစ္စည်း အင်ဂျင်နီယာ', en: 'Advanced Materials Engineering' },
  footer_link_terms: { my: 'စည်းမျဉ်းများနှင့် မူဝါဒများ', en: 'Terms & Policies' },
  footer_link_faq: { my: 'အမေးများသော မေးခွန်းများ', en: 'FAQs' },
  footer_link_about: { my: 'ကျွန်ုပ်တို့အကြောင်း', en: 'About Us' },
  footer_link_rules: { my: 'စည်းကမ်းများနှင့် စည်းမျဉ်းများ', en: 'Rules & Regulations' },
  footer_link_dp: { my: 'ဒေတာကာကွယ်ရေး', en: 'Data Protection' },
  footer_copyright: {
    my: '© ၂၀၂၅ နည်းပညာတက္ကသိုလ် - ရတနာပုံဆိုက်ဘာစီးတီး။ မူပိုင်ခွင့်များရယူပြီး။',
    en: '© 2025 University of Technology - Yatanarpon Cyber City. All Rights Reserved.',
  },
};

export default function SiteFooter() {
  const { lang, t } = useLanguage();

  return (
    <footer id="contact" className="bg-blue-900 text-white">
      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <img src="/Img/logo/utycc_logo_favicon/favicon.ico" alt="UTYCC Logo" className="h-12 mb-4" />
            <h3 className="text-lg font-bold">UTYCC</h3>
            <p className="text-blue-200 text-sm mt-4">
              <a href="https://maps.app.goo.gl/xEgFrM6hWEiYZdGYA" target="_blank" rel="noreferrer">
                {lang === 'my'
                  ? 'ရတနာပုံဆိုက်ဘာစီးတီး၊\nပြင်ဦးလွင်မြို့အနီး၊\nမန္တလေးတိုင်းဒေသကြီး၊ မြန်မာနိုင်ငံ'
                  : 'Yatanarpon Cyber City,\nNear Pyin Oo Lwin,\nMandalay Region, Myanmar'}
              </a>
            </p>
            <div className="mt-4 text-sm text-blue-200 space-y-1">
              <div><a href="mailto:utyccstudentaffair2010@gmail.com">utyccstudentaffair2010@gmail.com</a></div>
              <div><a href="mailto:info@utycc.site">info@utycc.site</a></div>
              <div><a href="tel:+959445767834">+959445767834</a></div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">{t('footer_faculties_title', FOOTER_DICT)}</h3>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><Link to="/majors/ist" className="hover:text-white">{t('footer_faculty_ist', FOOTER_DICT)}</Link></li>
              <li><Link to="/majors/ce" className="hover:text-white">{t('footer_faculty_ce', FOOTER_DICT)}</Link></li>
              <li><Link to="/majors/ece" className="hover:text-white">{t('footer_faculty_ece', FOOTER_DICT)}</Link></li>
              <li><Link to="/majors/pre" className="hover:text-white">{t('footer_faculty_pre', FOOTER_DICT)}</Link></li>
              <li><Link to="/majors/ame" className="hover:text-white">{t('footer_faculty_ame', FOOTER_DICT)}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">{t('footer_quick_links_title', FOOTER_DICT)}</h3>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><Link to="/terms" className="hover:text-white">{t('footer_link_terms', FOOTER_DICT)}</Link></li>
              <li><Link to="/faqs" className="hover:text-white">{t('footer_link_faq', FOOTER_DICT)}</Link></li>
              <li><Link to="/about" className="hover:text-white">{t('footer_link_about', FOOTER_DICT)}</Link></li>
              <li><Link to="/randr" className="hover:text-white">{t('footer_link_rules', FOOTER_DICT)}</Link></li>
              <li><Link to="/data-protection" className="hover:text-white">{t('footer_link_dp', FOOTER_DICT)}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">{t('footer_follow_title', FOOTER_DICT)}</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-blue-200 hover:text-white" aria-label="Facebook"><i className="fab fa-facebook-f text-xl" /></a>
              <a href="https://mm.linkedin.com/school/university-of-technology-yatanarpon-cyber-city/" target="_blank" rel="noreferrer" className="text-blue-200 hover:text-white" aria-label="LinkedIn"><i className="fab fa-linkedin-in text-xl" /></a>
              <a href="#" className="text-blue-200 hover:text-white" aria-label="YouTube"><i className="fa-brands fa-youtube" /></a>
              <a href="#" className="text-blue-200 hover:text-white" aria-label="TikTok"><i className="fa-brands fa-tiktok" /></a>
            </div>
            <br /><br />
            <div>
              <div className="newtons-cradle">
                <div className="newtons-cradle__dot" />
                <div className="newtons-cradle__dot" />
                <div className="newtons-cradle__dot" />
                <div className="newtons-cradle__dot" />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-blue-800 pt-6 text-center text-sm text-blue-300" dangerouslySetInnerHTML={{ __html: t('footer_copyright', FOOTER_DICT) }} />
      </div>
    </footer>
  );
}
