'use client'

import { useState, useEffect, useMemo, useRef } from 'react';
import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import WelcomeScreen from '@/components/WelcomeScreen';
import ShareBubble from '@/components/ShareBubble';
import DeveloperInfo from '@/components/DeveloperInfo';
import VisitorCounter from '@/components/VisitorCounter';
import ModernTabs from '@/components/ModernTabs';
import TabContent from '@/components/TabContent';
import TabDescription from '@/components/TabDescription';

const GlobalLawSearch = dynamic(() => import('@/components/GlobalLawSearch'), { ssr: false });
const AiAssistant = dynamic(() => import('@/components/AiAssistant'), { ssr: false, loading: () => <div className="fab-assistant fixed bottom-6 left-6 w-14 h-14 bg-gray-200 animate-pulse rounded-full shadow-lg z-[70]" /> });
const ElectronicLitigationTab = dynamic(() => import('@/components/ElectronicLitigationTab'), { ssr: false });
const LawyerToolsTab = dynamic(() => import('@/components/lawyer-tools/LawyerToolsTab'), { ssr: false });
const JudicialHierarchy = dynamic(() => import('@/components/JudicialHierarchy'), { ssr: false });
const JudicialInstitutionsInfo = dynamic(() => import('@/components/JudicialInstitutionsInfo'), { ssr: false });
const PlatformUpdates = dynamic(() => import('@/components/PlatformUpdates'), { ssr: false });

export default function HomePage() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [activeTab, setActiveTab] = useState<'judicial-info' | 'judicial' | 'search' | 'platform-updates' | 'e-litigation' | 'lawyer-tools'>('judicial-info');
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); const hasVisited = sessionStorage.getItem('hasVisited'); if (hasVisited) setShowWelcome(false); }, []);
  useEffect(() => {
    const onTourTab = (e: Event) => {
      const tab = (e as CustomEvent<string>).detail;
      if (['judicial-info','judicial','search','platform-updates','e-litigation','lawyer-tools'].includes(tab)) {
        setActiveTab(tab as typeof activeTab);
        requestAnimationFrame(() => document.getElementById('app-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    };
    window.addEventListener('shamil-tour-tab', onTourTab);
    return () => window.removeEventListener('shamil-tour-tab', onTourTab);
  }, []);
  const handleStart = () => { setShowWelcome(false); sessionStorage.setItem('hasVisited', 'true'); };

  const tabs = useMemo(() => [
    { id: 'judicial-info', label: 'دليل الهيئات والمندوبيات', shortLabel: 'الدليل', icon: '📞', description: 'الدليل الرئيسي لأرقام مندوبيات المحامين ومعلومات الهيئات القضائية، بمساهمة الزملاء وتحديثاتهم.' },
    { id: 'judicial', label: 'التقسيم القضائي للبلديات', shortLabel: 'الاختصاص', icon: '🏛️', description: 'حدد الاختصاص الإقليمي للمحاكم والمجالس لكل بلدية في الوطن.' },
    { id: 'search', label: 'القوانين', shortLabel: 'القوانين', icon: '📜', description: 'تصفح وابحث في القوانين الجزائرية المحدثة.' },
    { id: 'platform-updates', label: 'آخر تحديثات المنصة', shortLabel: 'التحديثات', icon: '🆕', description: 'تابع آخر الإضافات والتحسينات التي تمت على منصة الشامل القانوني.' },
    { id: 'e-litigation', label: 'التقاضي الإلكتروني', shortLabel: 'التقاضي', icon: '💻', description: 'منصات التقاضي الإلكتروني وأدوات تجهيز الملفات.' },
    { id: 'lawyer-tools', label: 'أدوات المحامي', shortLabel: 'الأدوات', icon: '💼', description: 'أدوات مهنية متخصصة للعمل القانوني.' },
  ], []);
  const modernTabsData = useMemo(() => tabs.map(tab => ({ id: tab.id, label: tab.label, shortLabel: tab.shortLabel, icon: tab.icon })), [tabs]);

  if (!mounted) return null;
  if (showWelcome) return <WelcomeScreen onStart={handleStart} />;
  const activeTabData = tabs.find(t => t.id === activeTab);

  return (
    <div className="app-shell min-h-screen flex flex-col overflow-x-hidden" dir="rtl">
      <nav className="app-topbar sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4"><div className="flex justify-between h-20 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setShowWelcome(true)}><div className="w-12 h-12 bg-[#c19a3d] dark:bg-[#f0c040] rounded-xl flex items-center justify-center shadow-lg"><span className="text-[#0a1f3a] text-2xl font-bold">⚖️</span></div><div className="flex flex-col"><h1 className="text-xl sm:text-3xl font-black text-[#1a3a5c] dark:text-[#f0c040] leading-none">الشامل القانوني</h1><p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">منصة قانونية جزائرية مستقلة</p></div></div>
          <div className="flex items-center gap-2"><VisitorCounter /><button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">{theme === 'dark' ? '☀️' : '🌙'}</button></div>
        </div></div>
      </nav>
      {showDisclaimer && (
        <div role="note" className="mx-auto mt-3 max-w-7xl px-3 sm:px-6 lg:px-8 w-full">
          <div className="relative rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 pl-10 text-xs sm:text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
            <button type="button" onClick={() => setShowDisclaimer(false)} aria-label="إغلاق التنبيه" title="إغلاق" className="absolute left-2 top-2 rounded-md p-1 text-amber-800 hover:bg-amber-200 dark:text-amber-200 dark:hover:bg-amber-900">
              <span aria-hidden="true" className="text-lg leading-none">×</span>
            </button>
            <strong>تنبيه:</strong> «الشامل» أداة مساعدة وليست مصدرًا رسميًا. تحقّق من النصوص والمعلومات من مصادرها الرسمية قبل الاعتماد عليها؛ فقد تتضمن النتائج أخطاء أو نقصًا.
          </div>
        </div>
      )}
      <section className="hero-band">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-center">
          <p className="hero-kicker">⚖️ الشامل القانوني</p>
          <h2 className="hero-title">المنصة القانونية الشاملة للتشريعات والأحكام</h2>
          <p className="hero-sub">القوانين الجزائرية، الاختصاص الإقليمي، دليل الهيئات وأدوات المحامي — في مكان واحد</p>
          <button type="button" className="hero-search" onClick={() => { setActiveTab('search'); document.getElementById('app-content')?.scrollIntoView({ behavior: 'smooth' }); }}>
            <span>ابحث في القوانين والمواد…</span><span className="hero-search-btn">بحث قانوني 🔍</span>
          </button>
          <div className="hero-tools">
            {[
              { id: 'search', icon: '📜', title: 'المكتبة القانونية', desc: 'تصفح وابحث في القوانين والمواد' },
              { id: 'judicial', icon: '🏛️', title: 'الاختصاص الإقليمي', desc: 'المحكمة المختصة لكل بلدية' },
              { id: 'judicial-info', icon: '📞', title: 'دليل الهيئات', desc: 'أرقام المندوبيات والهيئات القضائية' },
              { id: 'lawyer-tools', icon: '💼', title: 'أدوات المحامي', desc: 'حاسبات وأدوات مهنية متخصصة' },
            ].map(card => (
              <button key={card.id} type="button" className={`hero-tool${activeTab === card.id ? ' active' : ''}`} onClick={() => { setActiveTab(card.id as typeof activeTab); document.getElementById('app-content')?.scrollIntoView({ behavior: 'smooth' }); }}>
                <span className="hero-tool-icon">{card.icon}</span>
                <span className="hero-tool-title">{card.title}</span>
                <span className="hero-tool-desc">{card.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <main id="app-content" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-24 flex-grow w-full pt-6">
        <div className="tabs-wrap sticky top-[80px] z-40 mb-6"><ModernTabs tabs={modernTabsData} activeTab={activeTab} onTabChange={(tabId) => setActiveTab(tabId as typeof activeTab)} variant="pill" /></div>
        <div className="content-card p-3 sm:p-10 min-h-[400px]">
          <TabDescription icon={activeTabData?.icon || '📋'} title={activeTabData?.label || 'محتوى'} description={activeTabData?.description || ''} />
          <TabContent activeTab={activeTab}>
            {activeTab === 'search' && <GlobalLawSearch />}
            {activeTab === 'judicial' && <JudicialHierarchy />}
            {activeTab === 'judicial-info' && <JudicialInstitutionsInfo />}
            {activeTab === 'platform-updates' && <PlatformUpdates />}
            {activeTab === 'e-litigation' && <ElectronicLitigationTab />}
            {activeTab === 'lawyer-tools' && <LawyerToolsTab onBack={() => setActiveTab('judicial-info')} />}
          </TabContent>
        </div>
      </main>
      <AiAssistant /><ShareBubble /><DeveloperInfo />
      <footer className="app-footer py-6 mt-auto"><div className="max-w-7xl mx-auto px-4 text-center"><p className="text-gray-500 dark:text-gray-400 text-[10px] sm:text-sm">جميع الحقوق محفوظة © {new Date().getFullYear()} - الأستاذ سايج محمد</p><p className="text-amber-600 dark:text-amber-500 text-[8px] sm:text-xs mt-1 font-bold">صدقة جارية لروح الوالد سايج عبد النور رحمه الله</p><p className="mx-auto mt-3 max-w-4xl text-[10px] sm:text-xs leading-5 text-gray-500 dark:text-gray-400">«الشامل» أداة مساعدة؛ يرجى التحقق من المعلومات من مصادرها الرسمية قبل الاعتماد عليها.</p></div></footer>
      <style jsx global>{`.no-scrollbar::-webkit-scrollbar{display:none}.no-scrollbar{-ms-overflow-style:none;scrollbar-width:none}input,button{touch-action:manipulation}[dir="rtl"] .border-blue-100.bg-blue-50.p-5>div:first-child>div:first-child>p.mt-2.text-sm.leading-7{font-size:0;line-height:1.9rem}[dir="rtl"] .border-blue-100.bg-blue-50.p-5>div:first-child>div:first-child>p.mt-2.text-sm.leading-7::after{content:"🤝 هذا العمل مبادرة جماعية من الزملاء المحامين، هدفها تسهيل الوصول إلى أرقام مندوبيات المحامين ومعلومات الهيئات القضائية عبر مختلف أنحاء الوطن. 🎯 هدفنا الأساسي هو الحفاظ على أرقام مندوبيات المحامين مُحدّثة ودقيقة، حتى يستفيد منها جميع الزملاء عند الحاجة. 📱 إذا كان لديك رقم غير موجود، أو لاحظت رقمًا خاطئًا أو تغيّر رقمًا سابقًا، يمكنك التواصل معنا للمساهمة في تحديث الدليل وإثرائه. ساهم بمعلومة صحيحة، ليستفيد منها الجميع. 🤝";font-size:14px;line-height:1.9rem;display:block;color:inherit}`}</style>
    </div>
  );
}