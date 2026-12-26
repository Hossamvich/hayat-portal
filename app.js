/* Hayat Healthcare — Patient & Family Education Hub · v13 */
'use strict';

const CONTENT_VERSION = '14.3';

/* ---------------- Runtime config (config.json next to index.html) ----------------
   apiBase absent or ""  => the API lives on this same origin (the worker, localhost, a LAN preview)
   apiBase "https://..." => the API lives on that origin
   apiBase null          => no server: content comes from content/managed.json, nothing is sent anywhere */
let API = '';
let STATIC = false;
const BASE_KEY = location.pathname.replace(/[^/]*$/, ''); // keeps two copies on one host apart
async function loadConfig() {
  const key = `hh-config:${BASE_KEY}`;
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 2500);
  try {
    const r = await fetch('config.json', { cache: 'no-cache', signal: ctl.signal });
    if (r.status === 404) { store.set(key, {}); return {}; }
    if (!r.ok) throw new Error(String(r.status));
    const c = await r.json(); const cfg = c && typeof c === 'object' ? c : {};
    store.set(key, cfg); return cfg;
  } catch { return store.get(key, {}) || {}; } finally { clearTimeout(timer); }
}
function applyConfig(cfg) {
  const base = typeof cfg.apiBase === 'string' ? cfg.apiBase.trim().replace(/\/+$/, '') : '';
  API = /^https:\/\/[^\s"'<>]+$/i.test(base) || /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(base) ? base : '';
  STATIC = cfg.apiBase === null || (cfg.apiBase === undefined && /\.github\.io$/.test(location.hostname));
  const trial = $('#trialNote'); if (trial) trial.hidden = cfg.trial !== true;
  const privacy = $('#privacyNote'); if (privacy) privacy.hidden = false;
}

/* ---------------- Copy ---------------- */
const copy = {
  ar: {
    skip: 'انتقل إلى المحتوى', navHome: 'الرئيسية', navLibrary: 'المكتبة الصحية', navVideos: 'الفيديوهات', navDoctors: 'الأطباء', navDays: 'يوم بيوم', navVoice: 'صوتك يهمنا',
    tabHome: 'الرئيسية', tabLibrary: 'المكتبة', tabVideos: 'فيديو', tabDoctors: 'الأطباء', tabDays: 'التقويم', tabVoice: 'صوتك',
    tagline: 'لحياة طيبة', footer: 'هذه المعلومات للتثقيف ولا تغني عن تقييم الطبيب أو تعليمات فريقك المعالج.', numAmbulance: 'الإسعاف — الهلال الأحمر', numMoh: 'مركز الاستشارات الصحية — وزارة الصحة', footerReview: 'محتوى تثقيفي، والمراجعة السريرية النهائية قيد الإنجاز.', privateMark: 'سرّي',
    morning: 'صباح الخير', evening: 'مساء الخير', heroTitle: 'صحتك تبدأ <em>بمعلومة صح</em>', heroLead: 'موضوعات قصيرة بلهجة قريبة منك، فيديوهات أطبائنا، وتقويم صحي يومي — كل شي في مكان واحد وبدون تسجيل.',
    searchPh: 'وش تبي تعرف اليوم؟ مثال: سكر الحمل، الرضاعة…', search: 'ابحث', topicsN: n => `${n} موضوع`, videosN: n => `${n} فيديو`, doctorsN: n => `${n} طبيب`,
    suggest: ['الولادة الطبيعية', 'القيصرية', 'الرضاعة', 'السكري', 'ضربة الشمس'],
    todayKicker: 'يوم بيوم', today: 'اليوم', yesterday: 'أمس', tomorrow: 'بكرة', inDays: n => n === 2 ? 'بعد يومين' : `بعد ${n} ${n > 10 ? 'يومًا' : 'أيام'}`, daysAgo: n => n === 2 ? 'قبل يومين' : `قبل ${n} ${n > 10 ? 'يومًا' : 'أيام'}`, ongoing: 'مستمر الآن', exploreDays: 'التقويم الصحي كامل', learnMore: 'اقرأ عنه',
    quickKicker: 'وصول سريع', quickTitle: 'وش تحتاج الحين؟',
    qLibrary: 'المكتبة الصحية', qLibraryHint: n => n ? `${n} موضوع صحي` : 'مواضيع صحية مبسطة', qVideos: 'فيديوهات الأطباء', qVideosHint: 'شاهد واسمع من أطبائنا', qDoctors: 'فريق الرعاية', qDoctorsHint: 'تعرّف على أطبائنا', qDays: 'يوم بيوم', qDaysHint: 'المناسبات الصحية', qVoice: 'صوتك يهمنا', qVoiceHint: 'شكوى، اقتراح أو شكر', qSos: 'طوارئ', qSosHint: 'متى تتصل على 997؟',
    catKicker: 'تصفّح حسب اهتمامك', catTitle: 'المواضيع الصحية',
    journeyTitle: 'رحلة الأم والطفل', journeySub: 'من أول متابعة للحمل إلى أول رضعة — خطوة بخطوة.', step: n => `الخطوة ${n}`,
    featuredKicker: 'الأكثر أهمية', featuredTitle: 'مختارات لك', seeAll: 'عرض الكل',
    videosKicker: 'من أطبائنا', videosTitle: 'فيديوهات تثقيفية', doctorsKicker: 'فريق الرعاية', doctorsTitle: 'تعرّف على أطبائنا',
    voiceKicker: 'صوت المريض', voiceTitle: 'رأيك يوصل لفريق تجربة المريض', voiceBody: 'داخل المستشفى؟ بلّغنا فورًا مع رقم الغرفة. بعد الخروج؟ شاركنا تجربتك. وإذا عجبك شي، قل لنا نشكر الفريق.', voiceStart: 'أرسل رسالتك', voiceTrack: 'تابع رسالتك', vs1: 'ترسل', vs2: 'نراجعها', vs3: 'نتابع وننهي',
    sosKicker: 'أرقام مهمة', sosTitle: 'في الطوارئ لا تنتظر', sos997: 'الإسعاف — الهلال الأحمر', sos937: 'استشارات صحية 24 ساعة', sos911: 'الطوارئ الموحد', sosNurse: 'داخل المستشفى: زر النداء',
    libraryTitle: 'المكتبة الصحية', libraryLead: 'اختر موضوعك واقرأه على شكل قصص قصيرة، اختبر فهمك، واحفظه على جهازك.', libSearch: 'ابحث باسم المرض أو العملية أو العرض', all: 'الكل', saved: 'محفوظاتي', results: n => `${n} موضوع`, more: n => `عرض المزيد (${n})`, noResults: 'ما لقينا نتيجة', noResultsHint: 'جرّب كلمة ثانية أو اختر تصنيف.', clear: 'مسح',
    minutes: n => `${n} دقائق`, stories: n => `${n} شرائح`, startStory: 'ابدأ',
    listen: 'استمع للموضوع', stop: 'إيقاف', listenHint: 'قراءة صوتية لكل الشرائح', audioNA: 'القراءة الصوتية غير متاحة على هذا الجهاز',
    secStory: 'الموضوع باختصار', secMyth: 'صح ولا خطأ؟', mythTap: 'اضغط لتعرف الحقيقة', myth: 'يقولون', fact: 'الحقيقة', secQuiz: 'اختبر فهمك', secCheck: 'خطوات تسويها اليوم', secRed: 'متى تطلب المساعدة فورًا؟', secSources: 'المصادر العلمية', secRelated: 'مواضيع مرتبطة', secVideos: 'فيديوهات ذات صلة',
    next: 'التالي', prev: 'السابق', finish: 'خلصت ✓', of: (a, b) => `${a} / ${b}`,
    kind: { intro: 'تعرّف', know: 'وش لازم تعرف', do: 'وش تسوي', avoid: 'تجنّب', danger: 'انتبه', tip: 'نصيحة' },
    qNext: 'السؤال التالي', qResult: 'شوف النتيجة', qScore: (a, b) => `${a} من ${b}`, qGreat: 'ممتاز! فهمك واضح 👏', qGood: 'زين! راجع الشرائح مرة ثانية', qRetry: 'أعد الاختبار',
    checkDone: (a, b) => `أنجزت ${a} من ${b}`, inpatient: 'إذا كنت منوّم بالمستشفى: اضغط زر النداء أو كلّم التمريض فورًا.',
    doneTitle: 'أحسنت! خلصت الموضوع', doneBody: 'تقدر تحفظه أو تشاركه مع أهلك.', saveIt: 'احفظه', savedIt: 'محفوظ', shareIt: 'شاركه', copied: 'تم نسخ الرابط', imgCredit: 'الصورة:',
    videosLead: 'اسمع من أطبائنا مباشرة. اختر التخصص وشغّل الفيديو داخل المنصة.', vSearch: 'ابحث باسم الطبيب أو التخصص', featured: 'فيديو مميز', watch: 'شاهد', upNext: 'التالي', relatedTopics: 'اقرأ أكثر عن', aboutDoctor: 'عن الطبيب',
    doctorsLead: 'تعرّف على أطباء الحياة للرعاية الصحية وتخصصاتهم.', dSearch: 'ابحث باسم الطبيب أو التخصص', hasVideo: 'له فيديو',
    daysTitle: 'يوم بيوم — التقويم الصحي', daysLead: 'كل يوم له رسالة صحية. تعرّف على الأيام والأسابيع العالمية والمناسبات الصحية وارتباطها بصحتك.', next14: 'الأيام القادمة', nothingToday: 'ما فيه مناسبة صحية مسجلة لهذا اليوم — شوف القادم.', allMonths: 'كل الشهور', wk: 'أسبوع', mo: 'شهر', dy: 'يوم', from: 'من', to: 'إلى',
    voiceTitleFull: 'صوتك يهمنا', voiceLead: 'شكوى، اقتراح أو شكر — رسالتك تصل لفريق تجربة المريض ونتابعها حتى تنتهي.', trackTitle: 'تابع حالة رسالتك', trackPh: 'اكتب الرقم المرجعي مثل HNH-261202-AB12CD', trackBtn: 'تحقق', trackNotFound: 'ما لقينا رسالة بهذا الرقم. تأكد منه وحاول مرة ثانية.', trackErr: 'تعذر التحقق الآن، حاول بعد شوي.',
    st: { received: 'استلمنا رسالتك', in_progress: 'قيد المتابعة', resolved: 'تم الحل', closed: 'مغلقة' }, lastUpdate: 'آخر تحديث',
    w1: 'وين أنت الحين؟', w1s: 'نختار لك المسار الأنسب.', w2: 'رسالتك عن وش؟', w2s: 'اختر أقرب تصنيف.', w3: 'احكِ لنا', w3s: 'التفاصيل تساعدنا نخدمك أسرع.', w4: 'كيف نتواصل معك؟', w4s: 'اختياري — نحترم خصوصيتك.',
    stages: {
      urgent_inpatient: ['أنا منوّم وأحتاج تدخل الآن', 'يظهر لفريق تجربة المريض كبلاغ عاجل', '🚨'],
      inpatient: ['أنا منوّم — ملاحظة غير عاجلة', 'نتابعها خلال إقامتك', '🛏️'],
      outpatient: ['زيارة عيادة أو طوارئ', 'تجربة مراجعة اليوم أو قريبًا', '🏥'],
      after_discharge: ['بعد الخروج من المستشفى', 'شكوى أو اقتراح للمتابعة', '🏠']
    },
    cats: {
      nursing: ['الرعاية التمريضية', '👩‍⚕️'], medical: ['الأطباء والرعاية الطبية', '🩺'], housekeeping: ['النظافة والغرفة', '🧹'], food: ['الوجبات والتغذية', '🍽️'],
      appointments: ['المواعيد والانتظار', '⏱️'], billing: ['الفواتير والتأمين', '💳'], communication: ['التواصل والمعلومات', '💬'], facilities: ['المرافق والصيانة', '🔧'],
      compliment: ['شكر وتقدير', '💐'], suggestion: ['اقتراح تطوير', '💡'], other: ['أخرى', '📝']
    },
    room: 'رقم الغرفة', roomPh: 'مثال: 312', details: 'اكتب اللي صار أو اقتراحك', detailsPh: 'اذكر المكان والوقت واللي تحتاجه…', detailsHint: 'لا تكتب معلومات طبية حساسة غير ضرورية.', complimentPh: 'مين تحب تشكر؟ وش اللي عجبك؟',
    rate: 'تقييمك العام للتجربة', faces: ['سيئة', 'ضعيفة', 'مقبولة', 'جيدة', 'ممتازة'], attach: 'أرفق صورة أو فيديو أو رسالة صوتية (اختياري)', pick: 'اختر ملف', rec: 'سجّل صوتك', recStop: 'إيقاف التسجيل', recOn: 'جارٍ التسجيل…', recReady: 'تم تجهيز التسجيل الصوتي', recNA: 'التسجيل الصوتي غير مدعوم هنا', micDenied: 'ما قدرنا نشغّل المايك. اسمح بالوصول وحاول مرة ثانية.', noFile: 'ما اخترت ملف', tooBig: 'حجم الملف أكبر من المسموح (الصورة 10MB، الفيديو/الصوت 40MB).',
    name: 'الاسم (اختياري)', namePh: 'الاسم اللي تحب نناديك فيه', phone: 'رقم الجوال (اختياري)', phonePh: '05xxxxxxxx', consent: 'أوافق أن يستخدم فريق تجربة المريض رسالتي وأي صورة أو تسجيل أرفقته وبيانات التواصل لمتابعتها، وتُحفظ كما في صفحة الخصوصية. أرجو عدم تصوير أشخاص آخرين.',
    back: 'رجوع', cont: 'متابعة', send: 'إرسال آمن', sending: 'جارٍ الإرسال…', needStage: 'اختر وين أنت الحين.', needCat: 'اختر تصنيف الرسالة.', needRoom: 'اكتب رقم الغرفة للبلاغ العاجل.', needDetails: 'اكتب تفاصيل أكثر (10 أحرف على الأقل).', needConsent: 'لازم توافق على استخدام البيانات عشان نقدر نتابع.', sendErr: 'تعذر الإرسال الآن. تأكد من الاتصال وحاول مرة ثانية.',
    okTitle: 'وصلت رسالتك ✓', okBody: 'احتفظ بالرقم المرجعي عشان تتابع حالتها.', okUrgent: 'وصل بلاغك ومعلَّم عاجل لفريق تجربة المريض. إذا تحتاج مساعدة الآن أو الوضع طبي، اضغط زر النداء أو كلّم التمريض فورًا.', copy: 'نسخ', another: 'رسالة جديدة', trackIt: 'تابع الحالة', thanks: 'شكرًا لأنك ساعدتنا نتحسن 💙',
    safety: 'هذه الخدمة لملاحظات الخدمة والرعاية، وليست بديلًا عن طلب المساعدة الطبية. في الحالة الطبية الطارئة اضغط زر النداء أو اطلب التمريض فورًا.',
    offline: 'الاتصال ضعيف — نعرض لك النسخة المحفوظة', online: 'رجع الاتصال',
    footerPrivacy: 'نقيس الزيارات بشكل مجهول، بدون ما نعرف هويتك.', privacyLink: 'خصوصيتك وكيف نحمي بياناتك', trialNote: 'نسخة تجريبية للمراجعة.', announceLabel: 'إعلان من المستشفى', dismiss: 'إخفاء الإعلان',
    bookNow: 'احجز موعدك', bookWa: 'يفتح واتساب المستشفى برسالة جاهزة', bookCall: 'يتصل بالمستشفى', bookText: (n, s) => `السلام عليكم، أبغى أحجز موعد مع ${n}${s ? ` (${s})` : ''}.`,
    callHospital: 'اتصل بالمستشفى', whatsapp: 'واتساب المستشفى', emailUs: 'راسلنا بالبريد', call937: 'اتصل على 937', hospitalReply: 'رد المستشفى', videoNA: 'الفيديو غير متاح الآن', openVideo: 'افتح الفيديو',
    soonTitle: 'الإرسال الإلكتروني يفتح قريبًا', soonBody: 'ما نقدر نستقبل الرسائل من هذي الصفحة حاليًا. صوتك يهمنا، وتقدر توصله الآن بهذي الطرق:', soonNurse: 'داخل المستشفى', soonNurseHint: 'كلّم التمريض أو اضغط زر النداء', soonRelations: 'علاقات المرضى', soonRelationsHint: 'اسأل الاستقبال عن مكتب علاقات المرضى', soonMoh: '937 — وزارة الصحة', soonMohHint: 'للشكاوى والاستشارات الصحية على مدار الساعة', soonTrack: 'متابعة الرسائل تفتح مع الإرسال الإلكتروني قريبًا. إذا سبق وكلّمتنا، اسأل علاقات المرضى عن طلبك أو اتصل على 937.', soonMore: 'كيف توصّل صوتك الآن؟',
    groups: {}
  },
  en: {
    skip: 'Skip to content', navHome: 'Home', navLibrary: 'Health library', navVideos: 'Videos', navDoctors: 'Doctors', navDays: 'Day by day', navVoice: 'Your voice',
    tabHome: 'Home', tabLibrary: 'Library', tabVideos: 'Videos', tabDoctors: 'Doctors', tabDays: 'Calendar', tabVoice: 'Voice',
    tagline: 'A Life Well Lived', footer: 'This information is educational and does not replace your doctor’s assessment or your care team’s instructions.', numAmbulance: 'Ambulance — Red Crescent', numMoh: 'MOH health advice line', footerReview: 'Educational content; final clinical review is in progress.', privateMark: 'Private',
    morning: 'Good morning', evening: 'Good evening', heroTitle: 'Your health starts with <em>the right information</em>', heroLead: 'Short, friendly topics, videos from our doctors and a daily health calendar — all in one place, no sign-in.',
    searchPh: 'What would you like to learn? e.g. gestational diabetes…', search: 'Search', topicsN: n => `${n} topics`, videosN: n => `${n} videos`, doctorsN: n => `${n} doctors`,
    suggest: ['Normal birth', 'C-section', 'Breastfeeding', 'Diabetes', 'Heat stroke'],
    todayKicker: 'Day by day', today: 'Today', yesterday: 'Yesterday', tomorrow: 'Tomorrow', inDays: n => `In ${n} days`, daysAgo: n => `${n} days ago`, ongoing: 'Happening now', exploreDays: 'Full health calendar', learnMore: 'Learn more',
    quickKicker: 'Quick access', quickTitle: 'What do you need now?',
    qLibrary: 'Health library', qLibraryHint: n => n ? `${n} health topics` : 'Simple health topics', qVideos: 'Doctor videos', qVideosHint: 'Hear from our doctors', qDoctors: 'Care team', qDoctorsHint: 'Meet our doctors', qDays: 'Day by day', qDaysHint: 'Health awareness days', qVoice: 'Your voice', qVoiceHint: 'Complaint, idea or thanks', qSos: 'Emergency', qSosHint: 'When to call 997?',
    catKicker: 'Browse by interest', catTitle: 'Health topics',
    journeyTitle: 'Mother & baby journey', journeySub: 'From the first antenatal visit to the first feed — step by step.', step: n => `Step ${n}`,
    featuredKicker: 'Most important', featuredTitle: 'Picked for you', seeAll: 'See all',
    videosKicker: 'From our doctors', videosTitle: 'Education videos', doctorsKicker: 'Care team', doctorsTitle: 'Meet our doctors',
    voiceKicker: 'Patient voice', voiceTitle: 'Your feedback reaches the right person', voiceBody: 'In hospital? Report it now with your room number. After discharge? Share your experience. Happy with someone? Tell us so we can thank them.', voiceStart: 'Send a message', voiceTrack: 'Track a message', vs1: 'You send', vs2: 'We review', vs3: 'We resolve',
    sosKicker: 'Important numbers', sosTitle: 'In an emergency, don’t wait', sos997: 'Ambulance — Red Crescent', sos937: '24/7 health advice', sos911: 'Unified emergency', sosNurse: 'In hospital: call button',
    libraryTitle: 'Health library', libraryLead: 'Pick a topic, read it as short stories, check your understanding and save it on your device.', libSearch: 'Search a condition, procedure or symptom', all: 'All', saved: 'Saved', results: n => `${n} topics`, more: n => `Show more (${n})`, noResults: 'No results found', noResultsHint: 'Try another word or pick a category.', clear: 'Clear',
    minutes: n => `${n} min`, stories: n => `${n} slides`, startStory: 'Start',
    listen: 'Listen to this topic', stop: 'Stop', listenHint: 'Audio reading of all slides', audioNA: 'Audio reading is not available on this device',
    secStory: 'The topic in short', secMyth: 'Myth or fact?', mythTap: 'Tap to reveal the fact', myth: 'People say', fact: 'The fact', secQuiz: 'Check your understanding', secCheck: 'Things to do today', secRed: 'When to get help now', secSources: 'Clinical sources', secRelated: 'Related topics', secVideos: 'Related videos',
    next: 'Next', prev: 'Back', finish: 'Done ✓', of: (a, b) => `${a} / ${b}`,
    kind: { intro: 'Overview', know: 'What to know', do: 'What to do', avoid: 'Avoid', danger: 'Watch out', tip: 'Tip' },
    qNext: 'Next question', qResult: 'See result', qScore: (a, b) => `${a} of ${b}`, qGreat: 'Excellent! You’ve got it 👏', qGood: 'Good! Review the slides once more', qRetry: 'Try again',
    checkDone: (a, b) => `${a} of ${b} done`, inpatient: 'If you are in hospital: press the call button or tell your nurse right away.',
    doneTitle: 'Well done! You finished this topic', doneBody: 'Save it or share it with your family.', saveIt: 'Save', savedIt: 'Saved', shareIt: 'Share', copied: 'Link copied', imgCredit: 'Photo:',
    videosLead: 'Hear directly from our doctors. Choose a specialty and play the video right here.', vSearch: 'Search by doctor or specialty', featured: 'Featured video', watch: 'Watch', upNext: 'Up next', relatedTopics: 'Read more about', aboutDoctor: 'About the doctor',
    doctorsLead: 'Meet Hayat Healthcare doctors and their specialties.', dSearch: 'Search by doctor or specialty', hasVideo: 'Has video',
    daysTitle: 'Day by day — health calendar', daysLead: 'Every day carries a health message. Explore global days, weeks and health seasons and how they relate to you.', next14: 'Coming days', nothingToday: 'No health observance today — see what’s coming.', allMonths: 'All months', wk: 'Week', mo: 'Month', dy: 'Day', from: 'From', to: 'to',
    voiceTitleFull: 'Your voice matters', voiceLead: 'Complaint, suggestion or thanks — your message reaches the responsible team and we follow it to the end.', trackTitle: 'Track your message', trackPh: 'Enter your reference, e.g. HNH-261202-AB12CD', trackBtn: 'Check', trackNotFound: 'No message found with this reference. Please check it and try again.', trackErr: 'Could not check right now. Please try again shortly.',
    st: { received: 'Message received', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' }, lastUpdate: 'Last update',
    w1: 'Where are you now?', w1s: 'We’ll pick the right path.', w2: 'What is it about?', w2s: 'Choose the closest category.', w3: 'Tell us more', w3s: 'Details help us act faster.', w4: 'How can we reach you?', w4s: 'Optional — we respect your privacy.',
    stages: {
      urgent_inpatient: ['I’m admitted and need help now', 'Flagged as urgent for the patient experience team', '🚨'],
      inpatient: ['I’m admitted — not urgent', 'We follow up during your stay', '🛏️'],
      outpatient: ['Clinic or ER visit', 'Today’s or a recent visit', '🏥'],
      after_discharge: ['After leaving hospital', 'Complaint or suggestion for follow-up', '🏠']
    },
    cats: {
      nursing: ['Nursing care', '👩‍⚕️'], medical: ['Doctors & medical care', '🩺'], housekeeping: ['Cleanliness & room', '🧹'], food: ['Meals & nutrition', '🍽️'],
      appointments: ['Appointments & waiting', '⏱️'], billing: ['Billing & insurance', '💳'], communication: ['Communication & information', '💬'], facilities: ['Facilities & maintenance', '🔧'],
      compliment: ['Thanks & compliment', '💐'], suggestion: ['Improvement idea', '💡'], other: ['Other', '📝']
    },
    room: 'Room number', roomPh: 'e.g. 312', details: 'Tell us what happened or your idea', detailsPh: 'Mention the place, time and what you need…', detailsHint: 'Please avoid unnecessary sensitive medical details.', complimentPh: 'Who would you like to thank, and what did you like?',
    rate: 'Overall experience', faces: ['Bad', 'Poor', 'OK', 'Good', 'Excellent'], attach: 'Attach a photo, video or voice note (optional)', pick: 'Choose file', rec: 'Record voice', recStop: 'Stop recording', recOn: 'Recording…', recReady: 'Voice note ready', recNA: 'Voice recording is not supported here', micDenied: 'The microphone could not start. Allow access and try again.', noFile: 'No file selected', tooBig: 'File too large (image 10MB, video/audio 40MB).',
    name: 'Name (optional)', namePh: 'What should we call you', phone: 'Mobile (optional)', phonePh: '05xxxxxxxx', consent: 'I agree that the patient experience team may use my message, any photo or recording I attach, and my contact details to follow it up, kept as described on the privacy page. Please do not photograph other people.',
    back: 'Back', cont: 'Continue', send: 'Send securely', sending: 'Sending…', needStage: 'Choose where you are now.', needCat: 'Choose a category.', needRoom: 'Enter your room number for an urgent report.', needDetails: 'Add more details (at least 10 characters).', needConsent: 'Please agree so we can follow up.', sendErr: 'Could not send now. Check your connection and try again.',
    okTitle: 'Message received ✓', okBody: 'Keep the reference number to track it.', okUrgent: 'Your report arrived and is flagged urgent for the patient experience team. If you need help now or it is medical, press the call button or speak to the nurse right away.', copy: 'Copy', another: 'New message', trackIt: 'Track status', thanks: 'Thank you for helping us improve 💙',
    safety: 'This service is for care and service feedback and does not replace urgent medical help. In a medical emergency press the call button or call your nurse right away.',
    offline: 'Weak connection — showing the saved copy', online: 'Back online',
    footerPrivacy: 'Visits are counted anonymously, without identifying you.', privacyLink: 'Your privacy and how we protect your data', trialNote: 'Trial version for review.', announceLabel: 'Hospital announcement', dismiss: 'Dismiss announcement',
    bookNow: 'Book your appointment', bookWa: 'Opens the hospital WhatsApp with a ready message', bookCall: 'Calls the hospital', bookText: (n, s) => `Hello, I would like to book an appointment with ${n}${s ? ` (${s})` : ''}.`,
    callHospital: 'Call the hospital', whatsapp: 'Hospital WhatsApp', emailUs: 'Email us', call937: 'Call 937', hospitalReply: 'Reply from the hospital', videoNA: 'This video is not available right now', openVideo: 'Open the video',
    soonTitle: 'Online messages open soon', soonBody: 'This page cannot receive messages yet. Your voice matters, and you can reach us now in these ways:', soonNurse: 'In the hospital', soonNurseHint: 'Speak to your nurse or press the call button', soonRelations: 'Patient relations', soonRelationsHint: 'Ask reception for the patient relations office', soonMoh: '937 — Ministry of Health', soonMohHint: 'Complaints and health advice, 24 hours a day', soonTrack: 'Message tracking opens together with online messages. If you have already spoken to us, ask patient relations or call 937.', soonMore: 'How to reach us now',
    groups: {}
  }
};

const GROUPS = {
  maternity: { ar: 'الحمل والولادة', en: 'Pregnancy & birth', icon: '🤰', color: '#E0559A' },
  partner: { ar: 'شريك في رعايتك', en: 'Partners in care', icon: '🤝', color: '#0089CC' },
  breastfeeding: { ar: 'الرضاعة وحديثو الولادة', en: 'Breastfeeding & newborn', icon: '🍼', color: '#F07B4F' },
  chronic: { ar: 'الأمراض المزمنة', en: 'Chronic conditions', icon: '💙', color: '#0078BF' },
  emergency: { ar: 'الطوارئ والإسعافات', en: 'Emergencies & first aid', icon: '🚑', color: '#E0444E' },
  surgery: { ar: 'العمليات والتعافي', en: 'Surgery & recovery', icon: '🩺', color: '#2F6FD0' },
  longstay: { ar: 'الإقامة الطويلة ومقدم الرعاية', en: 'Long stay & caregivers', icon: '🤝', color: '#6C5DD3' },
  children: { ar: 'صحة الطفل', en: 'Child health', icon: '🧸', color: '#E39A1B' },
  women: { ar: 'صحة المرأة', en: 'Women’s health', icon: '🌸', color: '#C2185B' },
  infection: { ar: 'مكافحة العدوى والوقاية', en: 'Infection prevention', icon: '🧼', color: '#12A27A' },
  wellbeing: { ar: 'صحتك النفسية وسلامتك', en: 'Wellbeing & safety', icon: '🌿', color: '#1B9AAA' },
  seasonal: { ar: 'مواسم ومناسبات', en: 'Seasons & occasions', icon: '🌙', color: '#8A6D3B' }
};

const SPECIALTIES = {
  'specialty-eyes': { ar: 'العيون', en: 'Ophthalmology' }, 'specialty-respiratory': { ar: 'الصدر والحساسية', en: 'Respiratory & allergy' },
  'specialty-womens-health': { ar: 'صحة المرأة', en: 'Women’s health' }, 'specialty-rheumatology': { ar: 'الروماتيزم والألم', en: 'Rheumatology & pain' },
  'specialty-mental-health': { ar: 'الصحة النفسية', en: 'Mental health' }, 'specialty-nutrition': { ar: 'التغذية العلاجية', en: 'Clinical nutrition' },
  'specialty-internal-medicine': { ar: 'الباطنة', en: 'Internal medicine' }, 'specialty-oncology': { ar: 'الأورام', en: 'Oncology' },
  'specialty-pediatrics': { ar: 'الأطفال', en: 'Pediatrics' }, 'specialty-neuroscience': { ar: 'المخ والأعصاب', en: 'Neuroscience' },
  'specialty-ent': { ar: 'الأنف والأذن والحنجرة', en: 'ENT' }, 'specialty-orthopedics': { ar: 'العظام', en: 'Orthopedics' },
  'specialty-gastroenterology': { ar: 'الجهاز الهضمي والكبد', en: 'Gastroenterology' }, 'specialty-hematology': { ar: 'أمراض الدم', en: 'Hematology' },
  'specialty-surgery-obesity': { ar: 'الجراحة والسمنة', en: 'Surgery & bariatrics' }, tka: { ar: 'الركبة والمفاصل', en: 'Knee & joints' }
};
const GROUP_SPECIALTY = { partner: [], maternity: ['specialty-womens-health'], breastfeeding: ['specialty-womens-health', 'specialty-pediatrics'], women: ['specialty-womens-health'], children: ['specialty-pediatrics'], chronic: ['specialty-internal-medicine'], infection: ['specialty-internal-medicine'], wellbeing: ['specialty-mental-health'], surgery: ['specialty-surgery-obesity'], longstay: ['specialty-neuroscience'], seasonal: ['specialty-nutrition'], emergency: [] };
const TOPIC_SPECIALTY = {
  asthma: ['specialty-respiratory'], copd: ['specialty-respiratory'], 'child-asthma': ['specialty-respiratory', 'specialty-pediatrics'], 'home-oxygen': ['specialty-respiratory'], 'respiratory-infections': ['specialty-respiratory'], 'bronchiolitis-rsv': ['specialty-pediatrics', 'specialty-respiratory'], tuberculosis: ['specialty-respiratory'],
  'sickle-cell': ['specialty-hematology'], thalassemia: ['specialty-hematology'], 'g6pd-deficiency': ['specialty-hematology', 'specialty-pediatrics'], 'iron-deficiency': ['specialty-hematology'], 'pregnancy-anemia': ['specialty-womens-health', 'specialty-hematology'],
  'knee-osteoarthritis': ['tka', 'specialty-orthopedics', 'specialty-rheumatology'], tka: ['tka', 'specialty-orthopedics'], orif: ['specialty-orthopedics'], osteoporosis: ['specialty-orthopedics', 'specialty-rheumatology'], 'fracture-first-aid': ['specialty-orthopedics'], 'pain-management': ['specialty-rheumatology'],
  'fatty-liver': ['specialty-gastroenterology'], 'acid-reflux': ['specialty-gastroenterology'], 'endoscopy-colonoscopy': ['specialty-gastroenterology'], 'gallbladder-surgery': ['specialty-gastroenterology', 'specialty-surgery-obesity'], hepatitis: ['specialty-gastroenterology'],
  obesity: ['specialty-nutrition', 'specialty-surgery-obesity'], sleeve: ['specialty-surgery-obesity', 'specialty-nutrition'], 'healthy-eating': ['specialty-nutrition'], 'child-obesity': ['specialty-nutrition', 'specialty-pediatrics'], 'pregnancy-nutrition': ['specialty-nutrition', 'specialty-womens-health'], 'eid-healthy-eating': ['specialty-nutrition'], 'vitamin-d-deficiency': ['specialty-nutrition'],
  stroke: ['specialty-neuroscience'], seizure: ['specialty-neuroscience'], 'stroke-rehab': ['specialty-neuroscience'], 'dementia-care': ['specialty-neuroscience'],
  'cataract-surgery': ['specialty-eyes'], tonsillectomy: ['specialty-ent', 'specialty-pediatrics'], 'breast-cancer-screening': ['specialty-oncology', 'specialty-womens-health'], 'cervical-cancer-hpv': ['specialty-womens-health', 'specialty-oncology'],
  anxiety: ['specialty-mental-health'], depression: ['specialty-mental-health'], 'postpartum-depression': ['specialty-mental-health', 'specialty-womens-health'], 'sleep-health': ['specialty-mental-health'], 'caregiver-wellbeing': ['specialty-mental-health'],
  'type1-diabetes-child': ['specialty-pediatrics'], 'type2-diabetes': ['specialty-internal-medicine', 'specialty-nutrition'], hypertension: ['specialty-internal-medicine'], 'diabetic-foot': ['specialty-internal-medicine']
};
const FEATURED = ['normal-delivery', 'cesarean-recovery', 'breastfeeding-first-hour', 'gestational-diabetes', 'type2-diabetes', 'hypertension', 'heat-stroke', 'hand-hygiene', 'fall-prevention', 'hiv-aids', 'newborn-jaundice', 'when-to-go-er'];
const JOURNEY = ['antenatal-care', 'pregnancy-warning-signs', 'labor-signs', 'normal-delivery', 'cesarean-recovery', 'breastfeeding-first-hour', 'newborn-care', 'postpartum-care'];

/* ---------------- State & helpers ---------------- */
// Broken images fall back without inline handlers, so the page can run under a strict Content-Security-Policy.
document.addEventListener('error', e => {
  const img = e.target; if (!(img instanceof HTMLImageElement) || !img.dataset.fb) return;
  const mode = img.dataset.fb; delete img.dataset.fb;
  if (mode === 'remove') { img.parentElement?.querySelector('.initials')?.style.removeProperty('display'); img.remove(); } else if (mode === 'hide') img.style.visibility = 'hidden'; else img.src = 'assets/brand/placeholder.svg';
}, true);
const store = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full */ } }
};
const state = {
  lang: store.get('hh-lang', 'ar') === 'en' ? 'en' : 'ar',
  base: [], index: [], byId: new Map(), full: new Map(), managedIds: new Set(), managedReady: false, pending: false, days: [], media: { doctors: {}, videos: {}, credits: {} },
  managed: { videos: [], doctors: [], contacts: [], settings: {} },
  saved: new Set(store.get('hh-saved', [])),
  lib: { group: 'all', q: '', limit: 24, savedOnly: false }, vid: { spec: 'all', q: '' }, doc: { q: '' }, daysSel: null,
  topic: null, story: 0, quiz: null, video: null, speech: { on: false, run: 0, chunks: [], i: 0 },
  voice: null, view: 'home', lastFocus: null
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = k => copy[state.lang][k];
const L = v => (v && typeof v === 'object') ? (v[state.lang] ?? v.ar ?? v.en ?? '') : (v ?? '');
const LA = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[state.lang] || v.ar || v.en || []) : (Array.isArray(v) ? v : []);
const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
const norm = v => String(v || '').toLowerCase().normalize('NFKD').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const icon = {
  calendar: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5zM8 7h7M8 11h5"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="15" height="14" rx="3"/><path d="m17 10 5-3v10l-5-3z"/></svg>',
  team: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.6A8.5 8.5 0 1 1 21 12z"/></svg>',
  sos: '<svg viewBox="0 0 24 24"><path d="M12 2 2 20h20zM12 9v5M12 17.5v.5"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  stopI: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  clip: '<svg viewBox="0 0 24 24"><path d="m21 11-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6L15.5 6"/></svg>'
};

/* ---------------- Anonymous visit counting ----------------
   No cookies and no personal data: a random id that dies with the tab, and nothing at all with Do Not Track. */
const session = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } }
};
const IDLE_MS = 30 * 60000; // after half an hour away, coming back is a new visit
const visit = { sid: '', src: 'direct', ret: false };
// "?nostat=1" switches counting off on a staff phone ("?nostat=0" switches it back on).
{ const asked = new URLSearchParams(location.search).get('nostat'); if (asked === '1' || asked === '0') { store.set('hh-nostat', asked === '1'); } }
function trackingOn() { return !STATIC && navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true && !navigator.webdriver && store.get('hh-nostat') !== true; }
// Nothing is sent until a person is really there: a touch, a scroll, or three seconds with the page visible.
let humanHere = false; let waiting = [];
function sendTrack(url, body) {
  if (!humanHere) { if (waiting.length < 20) waiting.push([url, body]); return; }
  if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return;
  fetch(url, { method: 'POST', body, keepalive: true, credentials: 'omit', headers: { 'content-type': 'text/plain' } }).catch(() => {});
}
function confirmHuman() { if (humanHere) return; humanHere = true; const list = waiting; waiting = []; list.forEach(x => sendTrack(x[0], x[1])); }
['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(e => addEventListener(e, confirmHuman, { passive: true, once: true }));
{ let shown = 0; const t = setInterval(() => { if (document.visibilityState === 'visible' && (shown += 1) >= 3) { clearInterval(t); confirmHuman(); } }, 1000); }
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID(); // needs https; a LAN preview does not have it
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
}
function startVisit() {
  if (!trackingOn()) return;
  try {
    const asked = (new URLSearchParams(location.search).get('src') || '').toLowerCase();
    const src = /^[a-z0-9-]{1,40}$/.test(asked) ? asked : '';
    const known = session.get('hh-sid'); const knownSrc = session.get('hh-src') || 'direct';
    const fresh = !/^[0-9a-f-]{36}$/.test(known || '') || Date.now() - Number(session.get('hh-last')) > IDLE_MS;
    visit.sid = fresh ? uuid() : known;
    visit.src = src || (fresh ? 'direct' : knownSrc);
    visit.ret = fresh ? store.get('hh-seen') === 1 : session.get('hh-ret') === '1';
    session.set('hh-sid', visit.sid); session.set('hh-src', visit.src); session.set('hh-ret', visit.ret ? '1' : '0'); store.set('hh-seen', 1);
    let ref = ''; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h.slice(0, 80); } catch { /* no referrer */ }
    // A reload is the same visit; a new tab or a newly scanned QR code is a new one.
    if (fresh || visit.src !== knownSrc) track('visit', visit.src, ref ? { ref } : {});
    setInterval(() => { if (document.visibilityState === 'visible') track('ping', ''); }, 30000);
    // The last seconds count too: without this a 20-second visit would show as 0.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && humanHere) track('ping', ''); });
  } catch { /* analytics is best-effort */ }
}
function track(type, id, extra = {}) {
  if (!visit.sid || !trackingOn()) return;
  try {
    const now = Date.now(); const idle = now - (Number(session.get('hh-last')) || now) > IDLE_MS; session.set('hh-last', String(now));
    if (idle && type !== 'visit') { visit.sid = uuid(); visit.ret = true; session.set('hh-sid', visit.sid); session.set('hh-ret', '1'); track('visit', visit.src); }
    const body = JSON.stringify({ sid: visit.sid, type, id: String(id ?? '').slice(0, 60), src: visit.src, lang: state.lang, ret: visit.ret, ...extra });
    const url = `${API}/api/track`;
    sendTrack(url, body);
  } catch { /* analytics is best-effort */ }
}
let searchTimer; let lastSearch = '';
function trackSearch(view, raw, results) {
  clearTimeout(searchTimer);
  const q = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  if (q.length < 2 || q.includes('@') || (q.match(/[0-9٠-٩۰-۹]/g) || []).length >= 5) return;
  searchTimer = setTimeout(() => { const key = `${view}:${norm(q)}`; if (key === lastSearch) return; lastSearch = key; track('search', view, { q, results }); }, 1200);
}

async function getJSON(url, { timeout = 8000, attempts = 2 } = {}) {
  let last;
  for (let a = 0; a < attempts; a += 1) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, { cache: 'no-cache', signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } catch (e) { last = e; await new Promise(r => setTimeout(r, 300 * (a + 1))); } finally { clearTimeout(timer); }
  }
  throw last;
}

let toastTimer;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2600); }

/* ---------------- Media helpers ---------------- */
/** A built-in cover always resolves to the current file: its link carries the photo's version, so a replaced photo shows at once. */
function cover(path) { const id = /^assets\/topics\/([\w-]+)\.webp/.exec(path || '')?.[1]; return (id && state.base.find(x => x.id === id)?.image) || path; }
function topicImg(t) { return cover(t?.image || `assets/topics/${t?.id}.webp`); }
const safeUrl = u => { const x = String(u || '').trim(); return /^https:\/\//i.test(x) || /^(?:\/(?![\/\\])|assets\/|content\/)/.test(x) ? x : ''; };
// Managed content may point at the server ("/…" paths): those belong to the API host, not to this page.
function mediaUrl(u) { const x = safeUrl(u); return x.startsWith('/') ? (STATIC ? '' : API + x) : x; }
function keyUrl(key) { return STATIC || !key ? '' : `${API}/api/media/${String(key).split('/').map(encodeURIComponent).join('/')}`; }
function imgTag(src, alt = '', cls = '', extra = '') { return `<img ${cls ? `class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" ${/loading=/.test(extra) ? '' : 'loading="lazy" '}decoding="async" ${extra} data-fb="placeholder">`; }
function initials(name) { const c = String(name || '').replace(/^(?:د\.?|دكتور|dr\.?)\s*/i, '').trim().split(/\s+/); return (c.length > 1 ? c[0][0] + c[c.length - 1][0] : (c[0] || '').slice(0, 2)).toUpperCase(); }
function doctorPhoto(d) { return keyUrl(d.photoKey) || state.media.doctors?.[d.id]?.portrait || mediaUrl(d.photoUrl); }
function videoPoster(v) {
  const uploaded = /^\/api\/media\//.test(v.posterUrl || '') ? mediaUrl(v.posterUrl) : videoSource(v).poster || '';
  const own = uploaded || state.media.videos?.[v.id]?.poster || mediaUrl(v.posterUrl); if (own) return own;
  const s = videoSource(v); return s.kind === 'youtube' ? `https://i.ytimg.com/vi/${s.id}/hqdefault.jpg` : '';
}
/** Only links we recognise are embedded, always rebuilt from a validated id. */
function videoSource(v) {
  if (v.fileKey) { const src = keyUrl(v.fileKey); return src ? { kind: 'file', src } : { kind: 'none' }; }
  const raw = String(v.externalUrl || '').trim();
  if (raw.startsWith('/')) { const src = mediaUrl(raw); return src ? { kind: 'file', src } : { kind: 'none' }; }
  let u; try { u = new URL(raw); } catch { return { kind: 'none' }; }
  if (u.protocol !== 'https:') return { kind: 'none' };
  const host = u.hostname.toLowerCase().replace(/^(?:www|m|music)\./, '');
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? u.pathname.split('/')[1] : (u.searchParams.get('v') || u.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1]);
    return /^[\w-]{11}$/.test(id || '') ? { kind: 'youtube', id, tall: u.pathname.startsWith('/shorts/'), src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&autoplay=1&hl=${state.lang}` } : { kind: 'none' };
  }
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const id = u.pathname.match(/\/d\/([\w-]+)/)?.[1] || u.searchParams.get('id') || '';
    if (!/^[\w-]{20,100}$/.test(id)) return { kind: 'none' };
    // Our own light copy plays in the page's player; Google's player is only the last resort.
    const c = state.media.clips; const src = `https://drive.google.com/file/d/${id}/preview`;
    return c?.ids?.includes(id) ? { kind: 'file', id, tall: true, src: `${c.hosts[0]}v/${id}.mp4`, more: c.hosts.slice(1).map(h => `${h}v/${id}.mp4`), frame: src, poster: `assets/clips/${id}.webp` } : { kind: 'drive', id, src };
  }
  if (/\.(?:mp4|webm|mov|m4v)$/i.test(u.pathname)) return { kind: 'file', src: u.href };
  return { kind: 'link', src: u.href };
}
function stripDr(n) { return String(n || '').replace(/^(?:د\.?|دكتور)\s*/, '').trim(); }
function doctorForVideo(v) { return state.managed.doctors.find(d => { const n = stripDr(d.nameAr); return n && v.titleAr?.includes(n); }); }
function videosForDoctor(d) { const n = stripDr(d.nameAr); return n ? state.managed.videos.filter(v => v.titleAr?.includes(n)) : []; }
function highlightsOf(d) { const own = state.lang === 'ar' ? d.highlightsAr : (d.highlightsEn || d.highlightsAr); return String(own || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6); }
function highlightChips(d, max) { const h = highlightsOf(d).slice(0, max); return h.length ? `<span class="hl-chips">${h.map(x => `<span class="hl-chip">${esc(x)}</span>`).join('')}</span>` : ''; }
function vTitle(v) { return state.lang === 'ar' ? v.titleAr : (v.titleEn || v.titleAr); }
function dName(d) { return state.lang === 'ar' ? d.nameAr : (d.nameEn || d.nameAr); }
function dSpec(d) { return state.lang === 'ar' ? d.specialtyAr : (d.specialtyEn || d.specialtyAr); }
function specOf(v) { return L(SPECIALTIES[v.topicId]) || ''; }
function specialtiesForTopic(t) { return TOPIC_SPECIALTY[t.id] || GROUP_SPECIALTY[t.group] || []; }
function topicsForSpecialty(spec) {
  const ids = new Set();
  Object.entries(TOPIC_SPECIALTY).forEach(([id, specs]) => { if (specs.includes(spec)) ids.add(id); });
  Object.entries(GROUP_SPECIALTY).forEach(([g, specs]) => { if (specs.includes(spec)) state.index.filter(t => t.group === g).slice(0, 3).forEach(t => ids.add(t.id)); });
  return [...ids].map(id => state.byId.get(id)).filter(Boolean).slice(0, 6);
}

/* ---------------- Managed content (from the admin) ----------------
   Treated as untrusted: shapes are normalised, links whitelisted, text escaped when rendered. */
const STORY_KINDS = ['intro', 'know', 'do', 'avoid', 'danger', 'tip'];
const asObj = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
const asArr = v => Array.isArray(v) ? v : [];
const asText = v => (typeof v === 'string' || typeof v === 'number') ? String(v).trim() : '';
const asBi = v => { const ar = asText(asObj(v).ar), en = asText(asObj(v).en); return { ar: ar || en, en: en || ar }; };
const asBiList = v => { const l = x => asArr(x).map(asText).filter(Boolean); const ar = l(asObj(v).ar), en = l(asObj(v).en); return { ar: ar.length ? ar : en, en: en.length ? en : ar }; };
function cleanTopic(raw) {
  const d = asObj(raw); const id = asText(d.id);
  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(id) || !Object.keys(GROUPS).includes(d.group)) return null;
  const title = asBi(d.title);
  const stories = asArr(d.stories).map(asObj).map(x => ({ kind: STORY_KINDS.includes(x.kind) ? x.kind : 'know', title: asBi(x.title), text: asBi(x.text), points: asBiList(x.points) })).filter(x => x.title.ar || x.text.ar || x.points.ar.length);
  if (!title.ar || !stories.length) return null;
  const builtIn = state.base.find(x => x.id === id);
  return {
    id, group: d.group, icon: asText(d.icon).slice(0, 12), title, summary: asBi(d.summary), tags: asBiList(d.tags), stories,
    minutes: Math.min(60, Math.max(1, Math.round(Number(d.minutes) || 3))),
    image: mediaUrl(d.image) || builtIn?.image || 'assets/brand/placeholder.svg',
    myths: asArr(d.myths).map(asObj).map(m => ({ myth: asBi(m.myth), fact: asBi(m.fact) })).filter(m => m.myth.ar && m.fact.ar),
    quiz: asArr(d.quiz).map(asObj).map(q => ({ q: asBi(q.q), options: asBiList(q.options), answer: Number(q.answer), explain: asBi(q.explain) })).filter(q => q.q.ar && q.options.ar.length > 1 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.ar.length),
    checklist: asBiList(d.checklist), redFlags: asBiList(d.redFlags),
    sources: asArr(d.sources).map(asObj).map(x => ({ name: asText(x.name), url: asText(x.url) })).filter(x => x.name)
  };
}
function applyManaged(raw) {
  const m = asObj(raw); const rows = v => asArr(v).filter(x => x && typeof x === 'object');
  const order = (a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0) || a.id - b.id;
  state.managed = { doctors: rows(m.doctors).sort(order), videos: rows(m.videos).sort(order), contacts: rows(m.contacts), settings: asObj(m.settings) };
  state.managedIds.forEach(id => state.full.delete(id)); state.managedIds.clear();
  const merged = new Map(state.base.map(t => [t.id, t]));
  rows(m.topics).map(cleanTopic).filter(Boolean).forEach(t => { merged.set(t.id, t); state.full.set(t.id, t); state.managedIds.add(t.id); });
  asArr(m.hiddenTopics).forEach(id => merged.delete(id));
  const rank = Object.keys(GROUPS);
  state.index = [...merged.values()].sort((a, b) => rank.indexOf(a.group) - rank.indexOf(b.group));
  state.index.forEach(t => { t._s = searchKey(t); });
  state.byId = new Map(state.index.map(t => [t.id, t]));
  renderAnnounce(); renderFooterHelp();
}
async function loadManaged() {
  if (STATIC) return getJSON(`content/managed.json?v=${CONTENT_VERSION}`, { attempts: 2 });
  return getJSON(`${API}/api/public-content`, { attempts: 2, timeout: 9000 });
}
function renderAnnounce() {
  const box = $('#announce'); if (!box) return;
  const st = state.managed.settings;
  const text = st.bannerActive === true ? ((state.lang === 'en' && asText(st.bannerEn)) || asText(st.bannerAr) || asText(st.bannerEn)) : '';
  const key = `${asText(st.bannerAr)}|${asText(st.bannerEn)}`;
  box.hidden = !text || store.get('hh-announce') === key;
  if (box.hidden) { box.innerHTML = ''; return; }
  box.setAttribute('aria-label', T('announceLabel'));
  box.innerHTML = `<div class="wrap"><span aria-hidden="true">📢</span><p>${esc(text)}</p><button type="button" aria-label="${esc(T('dismiss'))}">×</button></div>`;
  $('button', box).onclick = () => { store.set('hh-announce', key); box.hidden = true; };
}
/** Hospital contact links, only for what the admin has filled in. */
function helpLinks() {
  const st = state.managed.settings; const out = [];
  const phone = asText(st.hospitalPhone).replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
  if (phone.replace(/\D/g, '').length >= 3) out.push({ href: `tel:${phone}`, icon: '📞', label: T('callHospital'), value: asText(st.hospitalPhone) });
  let wa = asText(st.whatsapp).replace(/\D/g, '').replace(/^00/, ''); if (/^05\d{8}$/.test(wa)) wa = `966${wa.slice(1)}`;
  if (wa.length >= 9 && wa.length <= 15) out.push({ href: `https://wa.me/${wa}`, icon: '💬', label: T('whatsapp'), value: asText(st.whatsapp) });
  const mail = asText(st.email);
  if (/^[^\s@"'<>?&]+@[^\s@"'<>?&]+\.[a-z]{2,}$/i.test(mail)) out.push({ href: `mailto:${mail}`, icon: '✉️', label: T('emailUs'), value: mail });
  return out;
}
/** Booking for one doctor: the doctor's own button from the dashboard, else the hospital WhatsApp, else its phone. Nothing filled in, nothing shown. */
function bookButton(d) {
  if (!d) return '';
  const own = asText(d.contactHref); const help = helpLinks();
  const wa = help.find(h => h.href.startsWith('https://wa.me/')); const tel = help.find(h => h.href.startsWith('tel:'));
  let href = /^(?:https:\/\/|tel:[\d+*#]|mailto:)/i.test(own) ? own : wa ? wa.href : tel ? tel.href : '';
  if (!href) return '';
  if (/^https:\/\/wa\.me\/\d+$/.test(href)) href += `?text=${encodeURIComponent(T('bookText')(dName(d), dSpec(d)))}`;
  const label = href.startsWith(own) && own && state.lang === 'ar' && !['', 'تواصل'].includes(asText(d.contactLabel)) ? asText(d.contactLabel) : T('bookNow');
  const hint = /^https:\/\/wa\.me\//.test(href) ? T('bookWa') : /^tel:/i.test(href) ? T('bookCall') : '';
  return `<a class="btn btn-primary book-btn" href="${esc(href)}" data-book="${esc(d.id)}"${/^https:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${icon.calendar}<span>${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ''}</span></a>`;
}
/** A doctor's page that is already open gets the newest number without closing it or restarting his video. */
function refreshBooking() {
  if ($('#videoSheet').hidden) return;
  const d = state.video ? doctorForVideo(state.video) : /^#\/?doctor\//.test(location.hash) ? state.managed.doctors.find(x => String(x.id) === decodeURIComponent(location.hash.split('/')[2] || '')) : null;
  const old = $('#videoBody .book-btn'); const html = bookButton(d);
  if (old) old.outerHTML = html; else if (html) ($('#videoBody .doc-mini') || $('#videoTitle'))?.insertAdjacentHTML('afterend', html);
}
function contactLinks() {
  return state.managed.contacts.map(c => ({ href: asText(c.href), icon: '☎️', label: asText(state.lang === 'ar' ? c.labelAr : (c.labelEn || c.labelAr)), value: asText(c.value) })).filter(c => /^(?:https:\/\/|tel:[\d+*#]|mailto:)/i.test(c.href) && c.label);
}
function helpAnchor(h, cls = '') {
  const out = /^https:/i.test(h.href);
  return `<a ${cls ? `class="${cls}" ` : ''}href="${esc(h.href)}"${out ? ' target="_blank" rel="noopener noreferrer"' : ''}><b aria-hidden="true">${esc(h.icon)}</b><span>${esc(h.label)}${h.value ? `<br><bdi dir="ltr">${esc(h.value)}</bdi>` : ''}</span></a>`;
}
function renderFooterHelp() { const box = $('#footerHelp'); if (box) box.innerHTML = helpLinks().map(h => helpAnchor(h)).join(''); }

/* ---------------- Health days ---------------- */
const DAY_MS = 86400000;
const atNoon = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const today = () => atNoon(new Date());
const addDays = (d, n) => new Date(d.getTime() + n * DAY_MS);
const diffDays = (a, b) => Math.round((atNoon(a) - atNoon(b)) / DAY_MS);
let hijriFmt;
try { hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric' }); } catch { hijriFmt = null; }
function hijriParts(d) { if (!hijriFmt) return null; const p = hijriFmt.formatToParts(d); return { m: +p.find(x => x.type === 'month').value, d: +p.find(x => x.type === 'day').value }; }
function nthWeekday(year, month, weekday, nth) {
  if (nth > 0) { const first = new Date(year, month - 1, 1, 12); const off = (weekday - first.getDay() + 7) % 7; return new Date(year, month - 1, 1 + off + (nth - 1) * 7, 12); }
  const last = new Date(year, month, 0, 12); const off = (last.getDay() - weekday + 7) % 7; return new Date(year, month, -off, 12);
}
function occurrences(ev, year) {
  const out = [];
  if (ev.date) { const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0; const [m, d] = ((leap && ev.leapYearDate) || ev.date).split('-').map(Number); out.push(new Date(year, m - 1, d, 12)); }
  else if (ev.rule) { const r = ev.rule; const d = nthWeekday(year, r.month, r.weekday, r.nth); if (d && !isNaN(d)) out.push(d); }
  else if (ev.hijri && hijriFmt) {
    for (let d = new Date(year, 0, 1, 12); d.getFullYear() === year; d = addDays(d, 1)) { const h = hijriParts(d); if (h && h.m === ev.hijri.month && h.d === (ev.hijri.day || 1)) out.push(new Date(d)); }
  }
  return out;
}
function buildCalendar() {
  const now = today(); const items = [];
  [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].forEach(y => state.days.forEach(ev => occurrences(ev, y).forEach(start => {
    const len = Math.max(1, ev.lengthDays || (ev.type === 'week' ? 7 : ev.type === 'month' ? 30 : 1));
    items.push({ ev, start, end: addDays(start, len - 1), len });
  })));
  items.sort((a, b) => a.start - b.start || a.len - b.len);
  return items;
}
function relLabel(item) {
  const now = today();
  if (item.len > 1 && now >= item.start && now <= item.end) return T('ongoing');
  const d = diffDays(item.start, now);
  if (d === 0) return T('today'); if (d === 1) return T('tomorrow'); if (d === -1) return T('yesterday');
  return d > 0 ? T('inDays')(d) : T('daysAgo')(-d);
}
function fmtDate(d, opts = { day: 'numeric', month: 'long' }) { return new Intl.DateTimeFormat(state.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', opts).format(d); }
function spotlight() {
  const cal = buildCalendar(); const now = today();
  const activeDays = cal.filter(i => i.len === 1 && diffDays(i.start, now) === 0);
  const activeWeeks = cal.filter(i => i.len > 1 && i.len <= 10 && now >= i.start && now <= i.end);
  const recent = cal.filter(i => i.len === 1 && diffDays(i.start, now) >= -2 && diffDays(i.start, now) < 0).reverse();
  const upcoming = cal.filter(i => i.start > now).slice(0, 3);
  const months = cal.filter(i => i.len > 20 && now >= i.start && now <= i.end);
  const main = activeDays[0] || activeWeeks[0] || recent[0] || upcoming[0];
  const extra = [...activeDays.slice(1), ...activeWeeks, ...recent, ...upcoming, ...months].filter(i => i !== main).slice(0, 3);
  return { main, extra };
}

/* ---------------- Rendering: shared bits ---------------- */
function topicCard(t) {
  if (!t) return '';
  const g = GROUPS[t.group] || {};
  return `<button class="tcard reveal" type="button" data-topic="${esc(t.id)}" style="--c:${g.color}">
    <div class="tcard-media">${imgTag(topicImg(t), L(t.title))}<span class="tcard-badge">${esc(L(g))}</span><span class="tcard-icon" aria-hidden="true">${esc(t.icon || g.icon || '')}</span><span class="tcard-time">${icon.clock}${esc(T('minutes')(t.minutes || 3))}</span></div>
    <div class="tcard-body"><h3>${esc(L(t.title))}</h3><p>${esc(L(t.summary))}</p><span class="tcard-cta"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${esc(T('startStory'))}</span></div>
    ${state.saved.has(t.id) ? '<span class="saved-mark" aria-hidden="true">★</span>' : ''}
  </button>`;
}
function videoCard(v) {
  const p = videoPoster(v); const d = doctorForVideo(v);
  return `<button class="vcard reveal" type="button" data-video="${esc(v.id)}">
    <div class="vcard-media">${p ? `<img src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fb="remove">` : ''}<span class="initials" aria-hidden="true" style="${p ? 'display:none' : ''}">${esc(initials(d ? dName(d) : vTitle(v)))}</span><span class="play" aria-hidden="true">${icon.play}</span></div>
    <div class="vcard-body"><span>${esc(specOf(v))}</span><h3>${esc(vTitle(v))}</h3></div>
  </button>`;
}
function doctorCard(d) {
  const p = doctorPhoto(d); const n = dName(d); const hv = videosForDoctor(d).length;
  return `<button class="dcard reveal" type="button" data-doctor="${esc(d.id)}">
    <div class="portrait"><span aria-hidden="true">${esc(initials(dName(d)))}</span>${p ? `<img src="${esc(p)}" alt="${esc(n)}" loading="lazy" referrerpolicy="no-referrer" data-fb="remove">` : ''}</div>
    <h3>${esc(n)}</h3><p>${esc(dSpec(d))}</p>${state.view === 'doctors' ? highlightChips(d, 3) : ''}${hv ? `<span class="has-video">${icon.play}${esc(T('hasVideo'))}</span>` : ''}
  </button>`;
}
function sectionHead(kicker, title, href) { return `<div class="section-head"><div><span class="kicker">${esc(kicker)}</span><h2>${esc(title)}</h2></div>${href ? `<a class="see-all" href="${href}">${esc(T('seeAll'))}</a>` : ''}</div>`; }
function eventCard(item, opts = {}) {
  const ev = item.ev; const now = today();
  const isNow = (item.len === 1 && diffDays(item.start, now) === 0) || (item.len > 1 && now >= item.start && now <= item.end);
  const typeLbl = item.len >= 20 ? T('mo') : item.len > 1 ? T('wk') : T('dy');
  const topics = (ev.topics || []).map(id => state.byId.get(id)).filter(Boolean);
  return `<article class="event${isNow ? ' now' : ''}" style="--c:${esc(ev.color || '#0078BF')}">
    <div class="ev-date"><span aria-hidden="true">${esc(ev.icon || '📅')}</span><b>${item.start.getDate()}</b><small>${esc(fmtDate(item.start, { month: 'short' }))}</small></div>
    <div>${opts.rel !== false ? `<span class="when">${esc(relLabel(item))}</span>` : ''}<h4>${esc(L(ev.title))}</h4>${item.len > 1 ? `<span class="range">${esc(typeLbl)} • ${esc(fmtDate(item.start))} – ${esc(fmtDate(item.end))}</span>` : ''}<p>${esc(L(ev.message))}</p>
    ${topics.length ? `<div class="chips">${topics.slice(0, 3).map(t => `<button class="chip" type="button" data-topic="${esc(t.id)}">${esc(t.icon || '')} ${esc(L(t.title))}</button>`).join('')}</div>` : ''}</div>
  </article>`;
}

/* ---------------- Views ---------------- */
/* ---------------- Room codes, reading plans and reading comfort ----------------
   A room code opens "#/r/312". Whatever follows the # is never sent to a server, so the room number stays on this phone:
   it is not in the statistics, and staff see it only when the patient sends a message with it. */
const ROOM = /^[A-Za-z0-9-]{1,10}$/;
const room = { get: () => { const r = session.get('hh-room') || ''; return ROOM.test(r) ? r : ''; }, set: r => session.set('hh-room', ROOM.test(r) ? r : '') };

const PLANS = {
  stay: { c: '#0078BF', icon: '🛏️', ar: ['أنا منوّم الآن', 'أساسيات تحميك وتريحك طول إقامتك'], en: ['I am admitted now', 'The essentials for a safe, comfortable stay'], topics: ['first-day-in-hospital', 'patient-safety', 'iv-line-care', 'fall-prevention', 'questions-for-your-doctor', 'fasting-before-tests', 'patient-rights'] },
  surgery: { c: '#002E5A', icon: '🏥', ar: ['عندي عملية', 'قبل العملية وبعدها، خطوة بخطوة'], en: ['I am having surgery', 'Before and after, step by step'], topics: ['before-surgery', 'anesthesia', 'pain-after-surgery', 'breathing-exercises', 'wound-care', 'blood-clot-prevention', 'discharge-home'] },
  pregnancy: { c: '#C2417F', icon: '🤰', ar: ['حامل', 'متابعة، تغذية، وعلامات لا تنتظر'], en: ['I am pregnant', 'Check-ups, food and warning signs'], topics: ['antenatal-care', 'pregnancy-nutrition', 'pregnancy-warning-signs', 'fetal-movements', 'labor-signs', 'normal-delivery'] },
  newborn: { c: '#0E8A68', icon: '👶', ar: ['ولدت، ومعي مولود', 'أول أيامك أنت وصغيرك'], en: ['I have a newborn', 'First days for you and your baby'], topics: ['postpartum-care', 'breastfeeding-first-hour', 'newborn-care', 'newborn-jaundice', 'safe-sleep', 'baby-vaccines'] },
  diabetes: { c: '#B3261E', icon: '🩸', ar: ['عندي سكري', 'السكر، القدم، العين، ورمضان'], en: ['I have diabetes', 'Sugar, feet, eyes and Ramadan'], topics: ['type2-diabetes', 'insulin-use', 'hypoglycemia', 'diabetic-foot', 'diabetic-eye-disease', 'ramadan-fasting-chronic'] },
  heart: { c: '#A8323A', icon: '❤️', ar: ['القلب والضغط', 'اعرف أرقامك واحمِ قلبك'], en: ['Heart and blood pressure', 'Know your numbers, protect your heart'], topics: ['hypertension', 'high-cholesterol', 'coronary-heart-disease', 'heart-attack', 'blood-thinners', 'quit-smoking-shisha'] },
  chest: { c: '#0F7C8A', icon: '🫁', ar: ['الصدر والتنفس', 'ربو، انسداد رئوي، والتهابات'], en: ['Chest and breathing', 'Asthma, COPD and infections'], topics: ['asthma', 'copd', 'respiratory-infections', 'flu-vaccine', 'home-oxygen', 'quit-smoking-shisha'] },
  kidney: { c: '#5B4BC4', icon: '💧', ar: ['الكلى والغسيل', 'حافظ على كليتك وافهم الغسيل'], en: ['Kidneys and dialysis', 'Protect your kidneys, understand dialysis'], topics: ['chronic-kidney-disease', 'dialysis', 'hypertension', 'kidney-stones', 'medication-safety'] },
  child: { c: '#8F5B00', icon: '🧸', ar: ['طفلي مريض', 'تعامل بثقة، واعرف متى تطلب مساعدة'], en: ['My child is ill', 'Care with confidence, know when to get help'], topics: ['child-hospital-stay', 'child-fever', 'diarrhea-dehydration', 'bronchiolitis-rsv', 'child-asthma', 'febrile-seizure'] },
  carer: { c: '#36648B', icon: '🤝', ar: ['مرافق أو أعتني بمريض', 'رعاية آمنة له وراحة لك'], en: ['I care for a patient', 'Safe care for them, rest for you'], topics: ['companion-guide', 'safe-transfers', 'pressure-injury', 'swallowing-difficulty', 'dementia-care', 'caregiver-wellbeing'] },
  home: { c: '#0E7A5C', icon: '🏠', ar: ['بطلع للبيت قريب', 'قبل ما تطلع: تأكد من هذي'], en: ['Going home soon', 'Check these before you leave'], topics: ['discharge-home', 'medication-safety', 'wound-care', 'your-care-plan', 'when-to-go-er', 'healthy-eating'] }
};
const PT = {
  ar: { showLbl: 'تعرّف على المنصة', pause: 'إيقاف الحركة', play: 'تشغيل الحركة', try: 'جرّب تبحث عن', allCases: n => `كل الحالات (${n})`, kicker: 'خطتي', title: 'اختر اللي يناسبك', sub: 'اختر حالتك ونرتب لك مواضيع قصيرة تبدأ بالأهم. كل موضوع كم دقيقة بس.', mine: 'خطتك', next: 'التالي في خطتك', start: 'ابدأ الآن', cont: 'كمّل', done: n => `خلّصت خطتك كاملة، ${n} مواضيع. ما شاء الله عليك!`, prog: (a, b) => `قرأت ${a} من ${b}`, change: 'غيّر الخطة', all: 'كل الخطط', read: 'قرأته', step: 'الخطوة', local: 'خطتك وتقدمك محفوظين في جوالك فقط، ما نشوفهم.', reset: 'امسح تقدمي', resetDone: 'تم مسح التقدم', saved: 'تم، هذا من خطتك ✓',
    room: r => `غرفة ${r}`, roomHi: 'الله يشفيك ويعافيك', roomSub: 'كل اللي تحتاجه وأنت على سريرك', rNow: 'أحتاج شي الآن', rNowS: 'تنبيه لفريق تجربة المريض', rSay: 'ملاحظة أو شكر', rSayS: 'رأيك يوصل للفريق', rPlan: 'افهم حالتي', rPlanS: 'مواضيع قصيرة لك', rHome: 'قبل ما أطلع', rHomeS: 'تأكد من خطوات الخروج', bell: 'حالة طبية أو ألم شديد؟ اضغط زر النداء جنب سريرك فورًا.', notRoom: 'مو غرفتي',
    winsK: 'صوتك وصل', winsT: 'قلتوا… وسوينا', winsL: 'تحسينات صارت بسبب رسائلكم.', winSaid: 'قلتوا', winDid: 'وسوينا', winsGo: 'عندك ملاحظة؟ قلها',
    gist: 'الزبدة في نص دقيقة', gDo: 'سوِّ:', gAvoid: 'تجنّب:', gHelp: 'اطلب مساعدة إذا لاحظت:', teach: 'قبل ما تقابل طبيبك', teachS: 'ثلاثة أسئلة تعطيك الصورة كاملة. اسألها بدون إحراج:', q: ['وش مشكلتي الأساسية؟', 'وش المطلوب مني أسويه؟', 'ليش مهم إني أسويه؟'], back: 'جرّب تشرح الموضوع لأحد من أهلك بكلامك. إذا وقفت عند نقطة، اسأل عنها ممرضك أو طبيبك.', copyQ: 'انسخ الأسئلة', clinT: 'فيه صورة طبية حقيقية', clinB: 'وضعناها عشان تساعدك تتعرّف على الحالة. بعض الناس ما يرتاح لهالنوع من الصور، فخليناها مخفية.', clinWhat: 'اللي في الصورة:', clinYes: 'شوف الصورة', clinNo: 'ما أبغى أشوفها', clinHide: 'أخفِ الصورة', clinLater: 'الصورة مخفية. تقدر تفتحها متى ما بغيت.', clinNote: 'الحالات تختلف من شخص لشخص. لا تشخّص نفسك من صورة، واسأل طبيبك.', wa: 'أرسلها واتساب', size: 'تكبير الخط', sizes: ['حجم الخط: عادي', 'حجم الخط: كبير', 'حجم الخط: كبير جدًا'],
    quickS: 'اختصر على نفسك، اضغط اللي ينطبق:', roomKnown: 'عبّيناها من كود الغرفة، عدّلها إذا تغيّرت.', solvedQ: 'هل انحلت مشكلتك فعلًا؟', yes: 'إي، انحلت', no: 'لا، ما انحلت', yesOk: 'الحمد لله! شكرًا إنك طمنتنا.', noOk: 'وصلنا ردك وفتحنا رسالتك من جديد، والفريق بيرجع يتابعها.', vErr: 'تعذر إرسال ردك، حاول بعد شوي.' },
  en: { showLbl: 'Get to know the portal', pause: 'Pause the slides', play: 'Play the slides', try: 'Try searching for', allCases: n => `All cases (${n})`, kicker: 'My plan', title: 'Choose what fits you', sub: 'Choose what fits you and we will order short topics, most important first. Each takes a few minutes.', mine: 'Your plan', next: 'Next in your plan', start: 'Start now', cont: 'Continue', done: n => `You finished your whole plan, ${n} topics. Well done!`, prog: (a, b) => `${a} of ${b} read`, change: 'Change plan', all: 'All plans', read: 'Read', step: 'Step', local: 'Your plan and progress stay on this phone only. We cannot see them.', reset: 'Clear my progress', resetDone: 'Progress cleared', saved: 'Done, that is one from your plan ✓',
    room: r => `Room ${r}`, roomHi: 'We wish you a quick recovery', roomSub: 'Everything you need, from your bed', rNow: 'I need something now', rNowS: 'Alerts the patient experience team', rSay: 'Feedback or thanks', rSayS: 'Goes to the team', rPlan: 'Understand my condition', rPlanS: 'Short topics for you', rHome: 'Before I leave', rHomeS: 'Check your discharge steps', bell: 'Medical problem or severe pain? Press the call bell by your bed right away.', notRoom: 'Not my room',
    winsK: 'We heard you', winsT: 'You said, we did', winsL: 'Changes made because of your messages.', winSaid: 'You said', winDid: 'We did', winsGo: 'Something to tell us?',
    gist: 'The gist in 30 seconds', gDo: 'Do:', gAvoid: 'Avoid:', gHelp: 'Get help if you notice:', teach: 'Before you see your doctor', teachS: 'Three questions that give you the full picture. Never be shy to ask them:', q: ['What is my main problem?', 'What do I need to do?', 'Why is it important for me to do this?'], back: 'Try explaining this topic to a family member in your own words. If you get stuck, ask your nurse or doctor about that part.', copyQ: 'Copy the questions', clinT: 'There is a real medical photo', clinB: 'It is here to help you recognise the condition. Some people find photos like this uncomfortable, so we keep it hidden.', clinWhat: 'What it shows:', clinYes: 'See the photo', clinNo: 'I’d rather not', clinHide: 'Hide the photo', clinLater: 'The photo is hidden. You can open it whenever you like.', clinNote: 'Every case looks different. Don’t diagnose yourself from a photo; ask your doctor.', wa: 'Send by WhatsApp', size: 'Text size', sizes: ['Text size: normal', 'Text size: large', 'Text size: extra large'],
    quickS: 'Save time, tap what applies:', roomKnown: 'Filled in from the room code. Change it if you moved.', solvedQ: 'Was your problem really solved?', yes: 'Yes, solved', no: 'No, not solved', yesOk: 'Glad to hear it. Thank you for letting us know.', noOk: 'We have your answer and reopened your message. The team will follow it up again.', vErr: 'Your answer could not be sent. Please try again shortly.' }
};
const P = k => PT[state.lang][k];
const readSet = () => new Set(store.get('hh-read', []));
const planTopics = id => (PLANS[id]?.topics || []).map(t => state.byId.get(t)).filter(Boolean);
const myPlan = () => { const id = store.get('hh-plan', ''); return PLANS[id] ? id : ''; };
const nextInPlan = (id, skip = '') => { const done = readSet(); return planTopics(id).find(t => !done.has(t.id) && t.id !== skip); };
/** Called when a patient reaches the last slide of a topic. */
function markRead(id) {
  const done = readSet(); if (done.has(id)) return;
  done.add(id); store.set('hh-read', [...done]);
  const slot = $('#planNext'); if (slot) slot.innerHTML = planNextHTML(id);
  if (PLANS[myPlan()]?.topics.includes(id)) toast(P('saved'));
}
function planCard(id) {
  const p = PLANS[id]; const list = planTopics(id); const done = readSet(); const n = list.filter(t => done.has(t.id)).length;
  return `<a class="plan-card reveal" href="#/plan/${id}" style="--c:${p.c}"><span class="plan-pic">${list[0] ? imgTag(topicImg(list[0]), '') : ''}<i aria-hidden="true">${p.icon}</i></span><b>${esc(p[state.lang][0])}</b><small>${esc(n ? P('prog')(n, list.length) : p[state.lang][1])}</small></a>`;
}
function planRing(n, total) { return `<span class="plan-ring" style="--p:${Math.round(n / Math.max(1, total) * 100)}" role="img" aria-label="${esc(P('prog')(n, total))}"><b aria-hidden="true">${n}/${total}</b></span>`; }
function planHome() {
  const id = myPlan();
  if (!id) return `<section class="wrap section">${sectionHead(P('kicker'), P('title'))}<p class="plan-sub">${esc(P('sub'))}</p><div class="plan-grid">${Object.keys(PLANS).slice(0, 6).map(planCard).join('')}</div><a class="more-btn plan-all" href="#/plan">${esc(P('allCases')(Object.keys(PLANS).length))}</a></section>`;
  const list = planTopics(id); const done = readSet(); const n = list.filter(t => done.has(t.id)).length; const next = nextInPlan(id);
  return `<section class="wrap section"><div class="plan-mine reveal" style="--c:${PLANS[id].c}"><div class="plan-mine-top">${planRing(n, list.length)}<div><span class="kicker">${esc(P('mine'))}</span><h2>${esc(PLANS[id][state.lang][0])}</h2></div><a class="plan-link" href="#/plan">${esc(P('change'))}</a></div>
    ${next ? `<a class="plan-next" href="#/topic/${esc(next.id)}">${imgTag(topicImg(next), '')}<span><small>${esc(P('next'))}</small><b>${esc(L(next.title))}</b><small>${esc(T('minutes')(next.minutes || 3))}</small></span><em>${esc(n ? P('cont') : P('start'))}</em></a>` : `<p class="plan-done">🎉 ${esc(P('done')(list.length))}</p>`}
    <a class="plan-link" href="#/plan/${id}">${esc(P('step'))} ${Math.min(n + 1, list.length)} / ${list.length}</a></div></section>`;
}
function viewPlan(params, id = state.planId) {
  const p = PLANS[id];
  if (!p) return `<section class="page-head"><div class="wrap"><span class="kicker" style="color:#9BE3FF">${esc(P('kicker'))}</span><h1>${esc(P('title'))}</h1><p>${esc(P('sub'))}</p></div></section><section class="wrap page-tools"><div class="plan-grid lift">${Object.keys(PLANS).map(planCard).join('')}</div><p class="safety-note calm">🔒 ${esc(P('local'))}</p></section>`;
  const list = planTopics(id); const done = readSet(); const n = list.filter(t => done.has(t.id)).length; const next = nextInPlan(id);
  return `<section class="page-head"><div class="wrap plan-head">${planRing(n, list.length)}<div><span class="kicker" style="color:#9BE3FF">${esc(P('mine'))}</span><h1>${p.icon} ${esc(p[state.lang][0])}</h1><p>${esc(p[state.lang][1])}</p></div></div></section>
  <section class="wrap page-tools"><ol class="plan-steps" style="--c:${p.c}">${list.map((t, i) => `<li class="${done.has(t.id) ? 'done' : t === next ? 'now' : ''}"><a href="#/topic/${esc(t.id)}"><span class="pn" aria-hidden="true">${done.has(t.id) ? '✓' : i + 1}</span>${imgTag(topicImg(t), '')}<span class="pt"><b>${esc(L(t.title))}</b><small>${esc(done.has(t.id) ? P('read') : T('minutes')(t.minutes || 3))}</small></span></a></li>`).join('')}</ol>
    ${next ? `<a class="btn btn-primary plan-go" href="#/topic/${esc(next.id)}">${esc(n ? P('cont') : P('start'))}: ${esc(L(next.title))}</a>` : `<p class="plan-done">🎉 ${esc(P('done')(list.length))}</p>`}
    <div class="chips plan-foot"><a class="chip" href="#/plan">${esc(P('all'))}</a>${n ? `<button class="chip" type="button" data-plan-reset>${esc(P('reset'))}</button>` : ''}</div>
    <p class="safety-note calm">🔒 ${esc(P('local'))}</p></section>`;
}
function planNextHTML(currentId) {
  const id = myPlan(); if (!id) return '';
  const next = nextInPlan(id, currentId); if (!next) return '';
  return `<a class="plan-next" href="#/topic/${esc(next.id)}">${imgTag(topicImg(next), '')}<span><small>${esc(P('next'))}</small><b>${esc(L(next.title))}</b><small>${esc(T('minutes')(next.minutes || 3))}</small></span><em>${esc(P('cont'))}</em></a>`;
}
const greeting = () => `${T(new Date().getHours() < 12 ? 'morning' : 'evening')}${state.lang === 'ar' ? '، حياك الله' : ''} 👋`;
/** Three photo stories, each with one clear next step. */
const SHOW = [
  { img: 'assets/topics/newborn-care.webp', at: '50% 40%', href: '#/plan/newborn', ar: ['من الحمل لأول حضن', 'خطوات بسيطة تطمنك على نفسك وعلى صغيرك.', 'رحلة الأم والمولود'], en: ['From pregnancy to the first hug', 'Simple steps for you and your little one.', 'Mother and baby'] },
  { img: 'assets/videos/2008.webp', at: '50% 18%', href: '#/videos', ar: ['اسمعها من طبيبك', 'أطباء الحياة يكلمونك مباشرة بالفيديو.', 'شاهد الفيديوهات'], en: ['Hear it from your doctor', 'Hayat doctors talk to you directly on video.', 'Watch the videos'] },
  { img: 'assets/topics/dementia-care.webp', at: '40% 30%', href: '#/voice', ar: ['صوتك يفرق معنا', 'ملاحظة أو شكر، نقراها ونتابعها.', 'قل رأيك'], en: ['Your voice matters', 'A concern or a thank-you: we read it and follow up.', 'Tell us'] }
];
/** Improvements the hospital made because of patients' messages. Nothing shows until the hospital adds a real one. */
function winsHTML(cta = true) {
  const en = state.lang === 'en';
  const wins = asArr(state.managed.settings.wins).map(w => ({ said: asText((en && w?.saidEn) || w?.said), did: asText((en && w?.didEn) || w?.did) })).filter(w => w.said && w.did).slice(0, 6);
  if (!wins.length) return '';
  return `<section class="wrap section wins"><div class="section-head"><div><span class="kicker">${esc(P('winsK'))}</span><h2>${esc(P('winsT'))}</h2><p>${esc(P('winsL'))}</p></div></div>
    <ul>${wins.map(w => `<li><p><b>${esc(P('winSaid'))}</b><span dir="auto">${esc(w.said)}</span></p><p class="did"><b>✓ ${esc(P('winDid'))}</b><span dir="auto">${esc(w.did)}</span></p></li>`).join('')}</ul>
    ${cta && !STATIC ? `<button class="btn btn-primary" type="button" data-open-voice>${icon.chat}${esc(P('winsGo'))}</button>` : ''}</section>`;
}
function showHTML() {
  return `<section class="wrap section show-wrap"><div class="show" id="show" role="group" aria-roledescription="${state.lang === 'ar' ? 'شرائح' : 'carousel'}" aria-label="${esc(P('showLbl'))}">
    <div class="show-track" id="showTrack">${SHOW.map((x, i) => `<article class="show-slide${i ? '' : ' on'}" aria-label="${i + 1} / ${SHOW.length}"><img src="${esc(cover(x.img))}" alt="" style="object-position:${x.at}" loading="lazy"><div class="show-text"><span class="hello">${esc((state.lang === 'ar' ? ['للأم والطفل', 'أطباء الحياة', 'صوت المريض'] : ['Mother and child', 'Our doctors', 'Patient voice'])[i])}</span><h2>${esc(x[state.lang][0])}</h2><p>${esc(x[state.lang][1])}</p><a class="btn show-btn" href="${x.href}">${esc(x[state.lang][2])} <span aria-hidden="true">${state.lang === 'ar' ? '←' : '→'}</span></a></div></article>`).join('')}</div>
    <div class="show-ctrl"><button type="button" class="show-pause" id="showPause" aria-label="${esc(P('pause'))}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button>${SHOW.map((x, i) => `<button type="button" class="show-dot${i ? '' : ' on'}" data-show="${i}" aria-label="${esc(x[state.lang][0])}"><i></i></button>`).join('')}</div></div></section>`;
}
/* ---------------- The opening: Khamis Mushait in 3D, and three doors into the platform ----------------
   The town follows the hour in Khamis. It is decoration with a purpose: turning it shows the hospital, the heritage houses
   and the mosque, and each door turns the town towards it. Every link in the town also exists as an ordinary tile. */
const TOWN = {
  ar: { h: 'وش تبي تعرف اليوم؟', sub: 'اختر من أنت، ونوصلك للي يهمك في لمسة.', roomSub: 'كل اللي تحتاجه وأنت على سريرك.', who: 'من أنت؟', drag: 'اسحب ولفّ خميس مشيط', left: 'لفّ المدينة لليسار', right: 'لفّ المدينة لليمين', scene: 'مجسم خميس مشيط: مستشفى الحياة، وبيوت عسير التراثية، والجامع، وجبال السروات', quick: 'وصول سريع', pins: { hospital: 'افهم حالتي', home: 'قبل البيت', mosque: 'السكينة والعبادة', dallah: 'قل رأيك' },
    people: { patient: ['أنا مريض', 'حالتي وعلاجي'], companion: ['أنا مرافق', 'كيف أساعده'], visitor: ['أنا زائر', 'زيارة وصحة'] } },
  en: { h: 'What would you like to know today?', sub: 'Tell us who you are and we take you straight there.', roomSub: 'Everything you need, from your bed.', who: 'Who are you?', drag: 'Drag to turn Khamis Mushait', left: 'Turn the town left', right: 'Turn the town right', scene: 'A model of Khamis Mushait: Hayat hospital, the heritage houses of Asir, the mosque and the Sarawat mountains', quick: 'Quick access', pins: { hospital: 'My condition', home: 'Going home', mosque: 'Prayer and calm', dallah: 'Tell us' },
    people: { patient: ['Patient', 'My care'], companion: ['Companion', 'How to help'], visitor: ['Visitor', 'Visit and health'] } }
};
const W = k => TOWN[state.lang][k];
const who = { get: () => { const w = store.get('hh-who', ''); return TOWN.ar.people[w] ? w : 'patient'; }, set: w => store.set('hh-who', w) };
const LINE = {
  patient: '<path d="M3 18v-7M3 14h18v4M21 14v-1a3 3 0 0 0-3-3h-7v4"/><circle cx="7" cy="10.500" r="1.800"/><path d="M15 3v4M13 5h4"/>',
  companion: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.300"/><path d="M2.500 20c0-3.500 2.300-6 5.500-6s5.500 2.500 5.500 6M15 14.600c3.500-.900 6.500 1.200 6.500 5.400"/>',
  visitor: '<path d="M12 21c-4.500-3-8-6.300-8-10.300C4 8 5.900 6.200 8.200 6.200c1.600 0 3 .900 3.800 2.200.800-1.300 2.200-2.200 3.800-2.200C18.100 6.200 20 8 20 10.700c0 4-3.500 7.300-8 10.300z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4M12 3V2"/>', ask: '<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9a2 2 0 1 1 2.700 1.900c-.500.200-.700.500-.700 1.100M12 14v.01"/>', video: '<rect x="3" y="6" width="12" height="12" rx="2.500"/><path d="m15 11 6-3.500v9L15 13z"/>',
  home: '<path d="m3 11 9-7 9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>', track: '<circle cx="11" cy="11" r="6.500"/><path d="m20.500 20.500-4.800-4.800M8.500 11l1.800 1.800 3.200-3.400"/>', move: '<circle cx="12" cy="4.500" r="2"/><path d="M12 8v6l-3.500 6M12 14l3.500 6M7 11l5-2.500 5 2.500"/>',
  alert: '<path d="M12 3.500 2.500 20h19zM12 10v4.500M12 17.500v.01"/>', chat: '<path d="M4 5h16v11H9l-5 4zM8 9.500h8M8 12.500h5"/>', rest: '<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>', hands: '<path d="M12 3s5 5.200 5 9a5 5 0 0 1-10 0c0-3.800 5-9 5-9zM10 13.500a2.200 2.200 0 0 0 2 1.700"/>', doctor: '<path d="M6 3v5a4 4 0 0 0 8 0V3M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>', leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-13 14M5 21c1-4 4-8 9-10"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'
};
const line = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${LINE[k]}</svg>`;
/** Each door: one large photo card first, then five short ones. "voice:" opens the message form at that stage. */
const DOORS = {
  patient: { img: 'assets/topics/patient-rights.webp', at: '60% 30%', to: '#/plan', ar: ['افهم حالتك', 'اختر حالتك، ونرتب لك المهم في دقايق.', 'ابدأ خطتي'], en: ['Understand your condition', 'Pick your condition and we line up what matters.', 'Start my plan'],
    tiles: [['bell', 'voice:urgent_inpatient', 'أحتاج شي الآن', 'يوصل لفريق تجربة المريض', 'I need something now', 'Goes to the patient experience team', 'hot'], ['ask', '#/topic/questions-for-your-doctor', 'قبل ما تقابل طبيبك', 'أسئلة تفيدك', 'Before you see your doctor', 'Questions worth asking'], ['video', '#/videos', 'أطباؤنا بالفيديو', 'شرح مباشر لك', 'Our doctors on video', 'Explained to you'], ['home', '#/plan/home', 'بطلع للبيت قريب', 'تأكد من هذي', 'Going home soon', 'Check these first'], ['track', '#/voice', 'وين وصلت ملاحظتي؟', 'تابعها برقمها', 'Where is my message?', 'Follow it by number']] },
  companion: { img: 'assets/topics/companion-guide.webp', at: '50% 35%', to: '#/topic/companion-guide', ar: ['دليل المرافق', 'وجودك يفرق. اعرف كيف تساعده وترتاح.', 'افتح الدليل'], en: ['The companion guide', 'Your presence matters. How to help, and rest too.', 'Open the guide'],
    tiles: [['alert', '#/topic/when-to-go-er', 'علامات ما تنتظر', 'متى تطلب مساعدة فورًا', 'Signs that cannot wait', 'When to get help at once', 'hot'], ['move', '#/topic/safe-transfers', 'ساعده يتحرك بأمان', 'له ولظهرك', 'Help them move safely', 'For them and your back'], ['chat', 'voice:inpatient', 'كلّم الفريق', 'سؤال أو ملاحظة', 'Talk to the team', 'A question or a concern'], ['home', '#/plan/home', 'رجعتكم للبيت', 'جهّز له كل شي', 'Going home together', 'Get everything ready'], ['rest', '#/topic/caregiver-wellbeing', 'لا تنسى نفسك', 'راحتك من راحته', 'Look after yourself', 'Your rest helps them']] },
  visitor: { img: 'assets/topics/hospital-visitors.webp', at: '50% 40%', to: '#/topic/hospital-visitors', ar: ['زيارة تفرح المريض', 'متى تزور، وكم تجلس، ووش تجيب معك.', 'اقرأ في دقيقتين'], en: ['A visit that lifts them', 'When to come, how long to stay, what to bring.', 'A two-minute read'],
    tiles: [['hands', '#/topic/hand-hygiene', 'نظّف يديك أول', 'تحميه وتحمي أهلك', 'Clean your hands first', 'Protects them and you'], ['doctor', '#/doctors', 'تعرّف على أطبائنا', 'تخصصاتهم وخبراتهم', 'Meet our doctors', 'Specialties and experience'], ['leaf', '#/library?g=wellbeing', 'صحتك أنت', 'نوم وأكل وحركة', 'Your own health', 'Sleep, food and movement'], ['cal', '#/days', 'مناسبات صحية', 'وش يصير هالشهر', 'Health days', 'What is on this month'], ['chat', 'voice:visitor', 'قل رأيك', 'ملاحظة أو شكر', 'Tell us', 'A concern or a thank-you']] }
};
/** A tile is a link, or a button when it opens the message form. */
function doorTag(to, cls, inner) {
  const v = to.startsWith('voice:') ? to.slice(6) : '';
  return v && !STATIC ? `<button type="button" class="${cls}" data-open-voice="${esc(v)}">${inner}</button>` : `<a class="${cls}" href="${v ? '#/voice' : esc(to)}">${inner}</a>`;
}
function quickHTML() {
  const d = DOORS[who.get()]; const L2 = d[state.lang]; const ar = state.lang === 'ar'; const r = room.get();
  const mine = who.get() === 'patient' && myPlan(); const next = mine ? nextInPlan(mine) : null;
  const big = next ? [P('mine'), L(next.title), P('cont')] : L2;
  return `<div class="doors">${doorTag(next ? `#/topic/${next.id}` : d.to, 'door-big', `<img src="${esc(next ? topicImg(next) : cover(d.img))}" alt="" style="object-position:${next ? 'center' : d.at}"><span><b>${esc(big[0])}</b><small>${esc(big[1])}</small><em>${esc(big[2])} <i aria-hidden="true">${ar ? '←' : '→'}</i></em></span>`)}
    ${d.tiles.map(x => doorTag(x[1], `door ${x[6] || ''}`, `<i aria-hidden="true">${line(x[0])}</i><b>${esc(ar ? x[2] : x[4])}</b><small>${esc(ar ? x[3] : x[5])}</small>`)).join('')}</div>
    ${r || who.get() !== 'visitor' ? `<p class="room-bell">🔔 ${esc(P('bell'))}</p>` : ''}`;
}
const khamisHour = () => (new Date().getUTCHours() + 3) % 24 + new Date().getUTCMinutes() / 60;
const skyNow = () => { const h = khamisHour(); return h < 5 || h >= 18.7 ? 'night' : h < 7 ? 'dawn' : h < 16.4 ? 'day' : 'sunset'; };
function townHTML() {
  const r = room.get(); const me = who.get(); const sky = skyNow();
  return `<section class="town" id="town" data-sky="${sky}"><div class="town-sky" aria-hidden="true"></div>
    <div class="town-in"><div class="town-text"><span class="town-hi">${esc(greeting())}${r ? `<b class="town-room">${esc(P('room')(r))}</b><button type="button" class="town-link" data-room-clear>${esc(P('notRoom'))}</button>` : ''}</span><h1>${esc(r ? P('roomHi') : W('h'))}</h1><p>${esc(r ? W('roomSub') : W('sub'))}</p></div>
    <div class="town-stage" id="townStage"><img class="town-still" src="assets/scene/${sky}.webp" alt="${esc(W('scene'))}" width="1112" height="800" fetchpriority="high"><div class="town-pins" id="townPins">${[['hospital', '#/plan'], ['home', '#/plan/home'], ['mosque', '#/topic/spiritual-care-in-hospital'], ['dallah', '#/voice']].map(([id, to]) => `<a class="pin" data-pin="${id}" href="${to}" tabindex="-1" aria-hidden="true"><span>${esc(W('pins')[id])}</span><i></i></a>`).join('')}</div>
      <button type="button" class="town-turn l" data-turn="-1" aria-label="${esc(W('left'))}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" class="town-turn r" data-turn="1" aria-label="${esc(W('right'))}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><span class="town-hint" id="townHint" hidden>${esc(W('drag'))}</span></div>
    <div class="town-who" role="group" aria-label="${esc(W('who'))}">${Object.entries(W('people')).map(([id, x]) => `<button type="button" data-who="${id}" aria-pressed="${id === me}">${line(id)}<span><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span></button>`).join('')}</div></div></section>`;
}
/** The 3D town is an extra: it loads after the page is ready, only on phones that can run it, and it rests when out of sight. */
let townWaits = false; let town3d = null; let townSeen = null; let townJs = null;
const townAllowed = () => { const n = navigator.connection || {}; return !matchMedia('(prefers-reduced-motion: reduce)').matches && !n.saveData && (navigator.deviceMemory || 8) >= 2 && !/2g/.test(n.effectiveType || '') && !!window.WebGLRenderingContext; };
function wireTown() {
  const box = $('#town'); if (!box) return;
  box.querySelectorAll('[data-who]').forEach(b => { b.onclick = () => { who.set(b.dataset.who); box.querySelectorAll('[data-who]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const q = $('#quickBox'); q.innerHTML = quickHTML(); q.classList.remove('swap'); void q.offsetWidth; q.classList.add('swap'); town3d?.api.look(b.dataset.who); }; });
  box.querySelectorAll('[data-turn]').forEach(b => { b.onclick = () => town3d?.api.turn(+b.dataset.turn); });
  stillPins(); document.fonts?.ready.then(stillPins);
  if (!townAllowed()) return;
  const go = () => startTown().catch(() => { /* the still picture stays */ });
  if (town3d) go(); else { const later = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 400)); if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); }
}
/** Every label stays on screen the whole time: it follows its place, slides over its neighbours instead of covering them, and a thin line keeps pointing at the place. */
const pinSide = {};
function placePins(pins, w) {
  const list = pins.map(p => { const el = document.querySelector(`[data-pin="${p.id}"]`); if (!el) return null; const s = el.firstElementChild; const half = (s.offsetWidth || 80) / 2; return { ...p, el, half, h: s.offsetHeight || 30, lx: Math.min(w - half - 4, Math.max(half + 4, p.x)), ly: p.y - 12 }; }).filter(Boolean);
  for (let k = 0; k < 6; k++) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], key = a.id + b.id, gap = Math.abs(a.lx - b.lx) - a.half - b.half;
    if (gap > 26) { if (!k) delete pinSide[key]; continue; }
    // The closer two labels come sideways, the further apart they slide, so nothing jumps.
    const u = Math.min(1, (26 - gap) / 22), need = (a.h + 5) * u * u * (3 - 2 * u); pinSide[key] ||= a.ly <= b.ly ? -1 : 1;
    const miss = need - (a.ly - b.ly) * pinSide[key]; if (miss > .2) { a.ly += pinSide[key] * miss / 2; b.ly -= pinSide[key] * miss / 2; }
  }
  const over = Math.min(0, ...list.map(p => p.ly - p.h - 2)); // never above the picture
  for (const p of list) {
    const ly = p.ly - over, dx = p.x - p.lx, dy = Math.max(0, p.y - ly);
    p.el.style.transform = `translate(${p.lx.toFixed(1)}px,${ly.toFixed(1)}px)`; const line = p.el.lastElementChild; line.style.height = `${Math.hypot(dx, dy).toFixed(1)}px`; line.style.transform = `rotate(${(-Math.atan2(dx, dy)).toFixed(3)}rad)`;
  }
}
/** Where the four places are in the still picture (share of its width and height). */
const STILL_PINS = { hospital: [.494, .384], home: [.236, .413], mosque: [.81, .405], dallah: [.188, .533] };
function stillPins() { const st = $('#townStage'); if (!st || town3d) return; const w = st.clientWidth, h = st.clientHeight, k = Math.min(w / 1112, h / 800); placePins(Object.entries(STILL_PINS).map(([id, [x, y]]) => ({ id, x: w / 2 + (x - .5) * 1112 * k, y: h / 2 + (y - .5) * 800 * k })), w); }
addEventListener('resize', () => stillPins());
async function startTown() {
  // A QR code that opens a topic straight away must not pay for a scene nobody sees: it starts when the topic closes.
  if (document.body.classList.contains('locked')) { townWaits = true; return; }
  townWaits = false;
  const sky = skyNow();
  if (town3d && town3d.sky !== sky) { town3d.api.stop(); town3d = null; }
  if (!town3d) {
    townJs ||= new Promise((ok, no) => { const x = document.createElement('script'); x.src = `scene.js?v=${CONTENT_VERSION}`; x.onload = ok; x.onerror = () => { townJs = null; no(new Error('scene')); }; document.head.append(x); });
    await townJs; if (town3d || !$('#townStage')) return; if (document.body.classList.contains('locked')) { townWaits = true; return; }
    const mark = new Image(); mark.src = 'assets/brand/logo.svg'; await mark.decode().catch(() => {});
    const logo = window.HayatScene.canvasTex(1024, 244, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const k = Math.min(w * .92 / 360, h * .8 / 68); if (mark.naturalWidth) g.drawImage(mark, (w - 360 * k) / 2, (h - 68 * k) / 2, 360 * k, 68 * k); });
    const stage = $('#townStage'); if (!stage || town3d) return;
    const canvas = document.createElement('canvas'); canvas.className = 'town-3d'; canvas.setAttribute('aria-hidden', 'true'); stage.prepend(canvas);
    const low = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4; let first = true;
    const onFrame = pins => { if (first) { first = false; canvas.closest('.town')?.classList.add('live'); } placePins(pins, canvas.clientWidth); };
    try { town3d = { sky, canvas, api: window.HayatScene.mount(canvas, { sky, low, logo, focus: who.get(), onFrame, onLost: endTown }) }; } catch { canvas.remove(); return; }
  } else { $('#townStage').prepend(town3d.canvas); $('#town').classList.add('live'); town3d.api.run(false); town3d.api.run(true); town3d.api.look(who.get()); }
  const box = $('#town'); box.querySelectorAll('.town-turn').forEach(x => { x.hidden = false; });
  const hint = $('#townHint'); if (!store.get('hh-turned', 0)) { hint.hidden = false; setTimeout(() => { hint.style.opacity = 0; }, 7000); const done = () => { store.set('hh-turned', 1); hint.hidden = true; }; town3d.canvas.addEventListener('pointerdown', done, { once: true }); box.querySelectorAll('.town-turn').forEach(b => b.addEventListener('click', done, { once: true })); }
  townSeen?.disconnect(); if ('IntersectionObserver' in window) { townSeen = new IntersectionObserver(e => town3d?.api.run((townInView = e[e.length - 1].isIntersecting) && townMayRun())); townSeen.observe(box); }
}
function endTown() { town3d?.api.stop(); town3d?.canvas.remove(); town3d = null; const b = $('#town'); if (b) { b.classList.remove('live'); b.querySelectorAll('.town-turn, #townHint').forEach(x => { x.hidden = true; }); stillPins(); } }
let townInView = true;
const townMayRun = () => !document.hidden && !document.body.classList.contains('locked') && !!$('#town');
/** The scene rests behind an open sheet, and starts late when a topic was opened first. */
function townSync() { if (townWaits && townMayRun()) startTown().catch(() => {}); else town3d?.api.run(townInView && townMayRun()); }
document.addEventListener('visibilitychange', townSync);
// Hand the graphics memory back when leaving the page; coming back with the Back button builds it again.
addEventListener('pagehide', () => { if (town3d) { endTown(); townWaits = true; } });
addEventListener('pageshow', e => { if (e.persisted) townSync(); });
function searchBox(videos, doctors) {
  return `<section class="wrap find"><form class="hero-search" id="heroSearch" role="search">${icon.search}<input id="heroQ" type="search" placeholder="${esc(T('searchPh'))}" aria-label="${esc(T('search'))}" autocomplete="off"><button type="submit">${esc(T('search'))}</button></form>
    <div class="suggest" role="group" aria-label="${esc(P('try'))}">${T('suggest').map(s => `<button type="button" data-suggest="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <p class="find-stats">${[T('topicsN')(state.index.length), videos ? T('videosN')(state.managed.videos.length) : '', doctors ? T('doctorsN')(state.managed.doctors.length) : ''].filter(Boolean).map(esc).join('<i aria-hidden="true">◆</i>')}</p></section>`;
}
let showTimer;
/** Slides move on their own every 6 seconds until the visitor touches them, pauses, or asks for less motion. */
function wireShow() {
  clearInterval(showTimer);
  const box = $('#show'); const track = $('#showTrack'); if (!box || !track) return;
  const slides = [...track.children]; const dots = $$('.show-dot', box); let at = 0;
  const auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mark = i => { at = i; slides.forEach((x, j) => { x.classList.toggle('on', j === i); x.querySelector('a').tabIndex = j === i ? 0 : -1; }); dots.forEach((d, j) => { d.classList.toggle('on', j === i); d.toggleAttribute('aria-current', j === i); }); };
  const go = i => track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: auto ? 'smooth' : 'auto' });
  const stop = () => { clearInterval(showTimer); showTimer = 0; box.classList.add('paused'); const b = $('#showPause'); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', P('play')); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'; };
  const start = () => { clearInterval(showTimer); box.classList.remove('paused'); const b = $('#showPause'); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', P('pause')); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>'; showTimer = setInterval(() => { if (!box.isConnected) { clearInterval(showTimer); return; } if (document.hidden || scrollY > innerHeight * .7 || document.body.classList.contains('locked')) return; go((at + 1) % slides.length); }, 6000); };
  track.addEventListener('scroll', () => { const i = Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth)); if (i !== at && slides[i]) mark(i); }, { passive: true });
  track.addEventListener('pointerdown', stop, { once: true }); track.addEventListener('focusin', stop, { once: true });
  dots.forEach((d, i) => { d.onclick = () => { stop(); go(i); }; });
  $('#showPause').onclick = () => (showTimer ? stop() : start());
  // Turning the phone or resizing keeps the same slide exactly in place.
  if (window.ResizeObserver) new ResizeObserver(() => { track.scrollTo({ left: slides[at].offsetLeft - slides[0].offsetLeft, behavior: 'instant' }); }).observe(track);
  mark(0); if (auto) start(); else stop();
}
/** The three or four lines that matter most, taken word for word from the topic's own slides. */
function gistHTML(t) {
  const pick = (kind, n) => (t.stories || []).filter(s => s.kind === kind).flatMap(s => LA(s.points)).slice(0, n);
  const rows = [...pick('do', 2).map(x => ['do', '✅', P('gDo'), x]), ...pick('avoid', 1).map(x => ['avoid', '⛔', P('gAvoid'), x]), ...(LA(t.redFlags).slice(0, 1)).map(x => ['help', '🚨', P('gHelp'), x])];
  return rows.length < 2 ? '' : `<section class="gist" aria-labelledby="gistT"><h2 id="gistT">⚡ ${esc(P('gist'))}</h2><ul>${rows.map(([k, ic, tag, x]) => `<li class="${k}"><i aria-hidden="true">${ic}</i><span><b>${esc(tag)}</b> ${esc(x)}</span></li>`).join('')}</ul></section>`;
}
/** Real clinical photos (skin, wounds, bites) stay hidden, and are not even downloaded, until the reader says yes. */
function clinicalHTML(t, view = 'ask') {
  const c = state.media.clinical?.[t.id]; if (!c) return '';
  const src = safeUrl(c.src) || c.src;
  if (view === 'show') return `<div class="clin open"><figure tabindex="-1"><img src="${esc(src)}" alt="${esc(L(c.what))}" width="960" height="600"><figcaption><b>${esc(L(c.what))}</b><span>${esc(P('clinNote'))}</span><small>${esc(T('imgCredit'))} ${esc(c.creator || '')}${c.license ? ` — ${esc(c.license)}` : ''} · <a href="${esc(safeUrl(c.landing) || '#')}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></small></figcaption></figure><button class="chip" type="button" data-clin="no">🙈 ${esc(P('clinHide'))}</button></div>`;
  if (view === 'no') return `<div class="clin shut"><span>🙈 ${esc(P('clinLater'))}</span><button class="link" type="button" data-clin="yes">${esc(P('clinYes'))}</button></div>`;
  return `<div class="clin"><h3>🛡️ ${esc(P('clinT'))}</h3><p>${esc(P('clinB'))}</p><p class="clin-what"><b>${esc(P('clinWhat'))}</b> ${esc(L(c.what))}</p><div class="clin-btns"><button class="chip" type="button" data-clin="yes">👁️ ${esc(P('clinYes'))}</button><button class="chip" type="button" data-clin="no">${esc(P('clinNo'))}</button></div></div>`;
}
function askHTML() { return `<section class="t-section"><div class="ask3"><h3>🩺 ${esc(P('teach'))}</h3><p>${esc(P('teachS'))}</p><ol>${P('q').map(q => `<li>${esc(q)}</li>`).join('')}</ol><p class="ask-back">🗣️ ${esc(P('back'))}</p><button class="chip" type="button" id="copyAsk">${esc(P('copyQ'))}</button></div></section>`; }
const topicLink = id => `${location.origin}${location.pathname}?src=whatsapp#/topic/${id}`;
const waLink = t => `https://wa.me/?text=${encodeURIComponent(`${L(t.title)}\n${L(t.summary)}\n${topicLink(t.id)}`)}`;
/** Text size for the whole site, remembered on this phone. */
const SIZES = [100, 115, 130];
function applySize() { const i = Math.min(2, Math.max(0, +store.get('hh-size', 0) || 0)); document.documentElement.style.fontSize = i ? `${SIZES[i]}%` : ''; return i; }
function nextSize() { const i = (applySize() + 1) % SIZES.length; store.set('hh-size', i); applySize(); toast(P('sizes')[i]); }
applySize();

const PHRASES = {
  nursing: { ar: ['تأخر الرد على زر النداء', 'أحتاج مساعدة في الحركة أو دورة المياه', 'أحتاج شرح أكثر عن علاجي'], en: ['The call bell was answered late', 'I need help moving or using the bathroom', 'I need my treatment explained more'] },
  medical: { ar: ['أبغى أقابل الطبيب وأفهم حالتي', 'ما وضحت لي خطة العلاج', 'أنتظر نتيجة تحليل أو أشعة'], en: ['I want to see the doctor and understand my condition', 'My treatment plan is not clear to me', 'I am waiting for a test or scan result'] },
  housekeeping: { ar: ['الغرفة تحتاج تنظيف', 'أحتاج تغيير الشراشف', 'دورة المياه تحتاج تنظيف'], en: ['The room needs cleaning', 'I need fresh bed sheets', 'The bathroom needs cleaning'] },
  food: { ar: ['الوجبة وصلت متأخرة', 'الوجبة وصلت باردة', 'الوجبة ما تناسب حميتي أو حساسيتي'], en: ['The meal arrived late', 'The meal arrived cold', 'The meal does not suit my diet or allergy'] },
  appointments: { ar: ['وقت الانتظار طويل', 'ما قدرت أحجز موعد', 'تغيّر موعدي بدون إبلاغي'], en: ['The waiting time was long', 'I could not book an appointment', 'My appointment changed without notice'] },
  billing: { ar: ['أحتاج توضيح للفاتورة', 'عندي مشكلة في موافقة التأمين', 'تأخر إنهاء إجراءات الخروج'], en: ['I need the bill explained', 'There is a problem with insurance approval', 'Discharge paperwork was delayed'] },
  communication: { ar: ['ما أحد شرح لي وش بيصير', 'أحتاج مترجم أو شرح أوضح', 'أهلي يحتاجون معلومات عن حالتي'], en: ['Nobody explained what will happen', 'I need an interpreter or a clearer explanation', 'My family needs information about my condition'] },
  facilities: { ar: ['التكييف ما يشتغل زين', 'التلفزيون أو الإضاءة فيها عطل', 'فيه إزعاج يمنعني من النوم'], en: ['The air conditioning is not working well', 'The TV or the lights are not working', 'Noise is keeping me awake'] },
  compliment: { ar: ['شكرًا للتمريض على اهتمامهم', 'شكرًا للطبيب على وضوحه وصبره', 'الخدمة كانت ممتازة وسريعة'], en: ['Thank you to the nurses for their care', 'Thank you to the doctor for being clear and patient', 'The service was excellent and fast'] }
};
function phraseChips(cat) { const list = PHRASES[cat]?.[state.lang]; return list ? `<div class="phrases"><small id="phrLbl">${esc(P('quickS'))}</small><div class="chips" role="group" aria-labelledby="phrLbl">${list.map(x => `<button type="button" class="chip" data-phrase="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div></div>` : ''; }
async function sendVerdict(ref, solved) {
  const box = $('#verdict'); if (!box) return; box.querySelectorAll('button').forEach(b => { b.disabled = true; });
  try {
    const r = await fetch(`${API}/api/complaints/track`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ ref, solved }) });
    if (!r.ok) throw new Error();
    box.innerHTML = `<p role="status"><b>${solved ? '💚' : '🔄'} ${esc(solved ? P('yesOk') : P('noOk'))}</b></p>`;
  } catch { box.querySelectorAll('button').forEach(b => { b.disabled = false; }); toast(P('vErr')); }
}

function viewHome() {
  const groups = Object.entries(GROUPS);
  const firstImg = g => { const t = state.index.find(x => x.group === g); return t ? topicImg(t) : ''; };
  const { main, extra } = spotlight();
  const featured = FEATURED.map(id => state.byId.get(id)).filter(Boolean);
  const journey = JOURNEY.map(id => state.byId.get(id)).filter(Boolean);
  const vids = state.managed.videos.slice(0, 10);
  const docs = state.managed.doctors.slice(0, 14);
  return `
  ${townHTML()}
  <section class="wrap quick-wrap" id="quickBox" aria-label="${esc(W('quick'))}">${quickHTML()}</section>
  ${searchBox(vids.length, docs.length)}
  ${planHome()}
  ${showHTML()}
  ${winsHTML()}

  ${main ? `<section class="wrap section today reveal"><div class="today-card" style="--accent:${esc(main.ev.color || '#0078BF')}">
    <div class="today-top"><div class="today-icon" aria-hidden="true">${esc(main.ev.icon || '📅')}</div><div><span class="today-when">${esc(T('todayKicker'))} • ${esc(relLabel(main))} • ${esc(fmtDate(main.start))}</span><h3>${esc(L(main.ev.title))}</h3></div></div>
    <div><p>${esc(L(main.ev.message))}</p>${(main.ev.topics || []).length ? `<div class="chips" style="margin-top:10px">${main.ev.topics.map(id => state.byId.get(id)).filter(Boolean).slice(0, 3).map(t => `<button class="chip" type="button" data-topic="${esc(t.id)}">${esc(t.icon || '')} ${esc(L(t.title))}</button>`).join('')}</div>` : ''}
    ${extra.length ? `<div class="chips" style="margin-top:10px">${extra.map(i => `<a class="chip" href="#/days">${esc(i.ev.icon || '')} ${esc(relLabel(i))}: ${esc(L(i.ev.title))}</a>`).join('')}</div>` : ''}</div>
    <a class="btn btn-navy" href="#/days">${icon.cal}${esc(T('exploreDays'))}</a>
  </div></section>` : ''}

  <section class="wrap section">${sectionHead(T('quickKicker'), T('quickTitle'))}
    <div class="quick">
      <a href="#/library" class="reveal"><span class="qa-icon" style="--c:#0078BF">${icon.book}</span><strong>${esc(T('qLibrary'))}</strong><small>${esc(T('qLibraryHint')(state.index.length))}</small></a>
      <a href="#/videos" class="reveal"><span class="qa-icon" style="--c:#002E5A">${icon.video}</span><strong>${esc(T('qVideos'))}</strong><small>${esc(T('qVideosHint'))}</small></a>
      <a href="#/doctors" class="reveal"><span class="qa-icon" style="--c:#1B9AAA">${icon.team}</span><strong>${esc(T('qDoctors'))}</strong><small>${esc(T('qDoctorsHint'))}</small></a>
      <a href="#/days" class="reveal"><span class="qa-icon" style="--c:#6C5DD3">${icon.cal}</span><strong>${esc(T('qDays'))}</strong><small>${esc(T('qDaysHint'))}</small></a>
      <a href="#/voice" class="reveal"><span class="qa-icon" style="--c:#12A27A">${icon.chat}</span><strong>${esc(T('qVoice'))}</strong><small>${esc(T('qVoiceHint'))}</small></a>
      <a href="#/topic/when-to-go-er" class="reveal"><span class="qa-icon" style="--c:#E0444E">${icon.sos}</span><strong>${esc(T('qSos'))}</strong><small>${esc(T('qSosHint'))}</small></a>
    </div>
  </section>

  <section class="wrap section">${sectionHead(T('catKicker'), T('catTitle'), '#/library')}
    <div class="bubbles">${groups.map(([id, g]) => `<a class="bubble" href="#/library?g=${id}" style="--c:${g.color}"><span class="bubble-ring"><span>${firstImg(id) ? imgTag(firstImg(id), '') : esc(g.icon)}</span></span><b>${esc(L(g))}</b></a>`).join('')}</div>
  </section>

  ${journey.length ? `<section class="wrap section"><div class="journey reveal"><span class="kicker" style="color:var(--pink)">🤰 → 👶</span><h2>${esc(T('journeyTitle'))}</h2><p class="sub">${esc(T('journeySub'))}</p>
    <div class="journey-track">${journey.map((t, i) => `<button class="journey-step" type="button" data-topic="${esc(t.id)}">${imgTag(topicImg(t), '')}<span class="st">${esc(T('step')(i + 1))}</span><b>${esc(L(t.title))}</b></button>`).join('')}</div></div></section>` : ''}

  ${featured.length ? `<section class="wrap section">${sectionHead(T('featuredKicker'), T('featuredTitle'), '#/library')}<div class="rail">${featured.map(topicCard).join('')}</div></section>` : ''}
  ${vids.length ? `<section class="wrap section">${sectionHead(T('videosKicker'), T('videosTitle'), '#/videos')}<div class="rail">${vids.map(videoCard).join('')}</div></section>` : ''}
  ${docs.length ? `<section class="wrap section">${sectionHead(T('doctorsKicker'), T('doctorsTitle'), '#/doctors')}<div class="rail drail">${docs.map(doctorCard).join('')}</div></section>` : ''}

  ${STATIC ? `<section class="wrap section"><div class="voice-cta reveal"><div><span class="kicker" style="color:#9BE3FF">${esc(T('voiceKicker'))}</span><h2>${esc(T('soonTitle'))}</h2><p>${esc(T('soonBody'))}</p>
    <div class="voice-actions" style="margin-top:16px"><a class="btn btn-primary" href="#/voice">${icon.chat}${esc(T('soonMore'))}</a><a class="btn btn-ghost" href="tel:937">${esc(T('call937'))}</a></div></div></div></section>` : `<section class="wrap section"><div class="voice-cta reveal"><div><span class="kicker" style="color:#9BE3FF">${esc(T('voiceKicker'))}</span><h2>${esc(T('voiceTitle'))}</h2><p>${esc(T('voiceBody'))}</p>
    <div class="voice-actions" style="margin-top:16px"><button class="btn btn-primary" type="button" data-open-voice>${icon.chat}${esc(T('voiceStart'))}</button><a class="btn btn-ghost" href="#/voice">${esc(T('voiceTrack'))}</a></div></div>
    <div class="voice-steps"><div><b>01</b><span>${esc(T('vs1'))}</span></div><div><b>02</b><span>${esc(T('vs2'))}</span></div><div><b>03</b><span>${esc(T('vs3'))}</span></div></div></div></section>`}

  <section class="wrap section">${sectionHead(T('sosKicker'), T('sosTitle'))}
    <div class="sos-strip"><a href="tel:997"><b>997</b><span>${esc(T('sos997'))}</span></a><a href="tel:937" style="--c:var(--blue)"><b>937</b><span>${esc(T('sos937'))}</span></a><a href="tel:911" style="--c:#A45F00"><b>911</b><span>${esc(T('sos911'))}</span></a><a href="#/topic/when-to-go-er" style="--c:var(--green)"><b>🔔</b><span>${esc(T('sosNurse'))}</span></a>${helpLinks().map(h => helpAnchor(h, 'hosp')).join('')}</div>
  </section>`;
}

function libraryResults() {
  const q = norm(state.lib.q).trim();
  return state.index.filter(t => (state.lib.group === 'all' || t.group === state.lib.group) && (!state.lib.savedOnly || state.saved.has(t.id)) && (!q || q.split(/\s+/).every(term => t._s.includes(term))));
}
const LIB_PAGE = 24;
function moreBtn(left) { return left > 0 ? `<button class="more-btn" type="button" id="libMore">${esc(T('more')(left))}</button>` : ''; }
function libraryOut(res) {
  return `<div class="result-line"><span>${esc(T('results')(res.length))}</span></div>
    ${res.length ? `<h2 class="sr-only">${esc(state.lang === 'ar' ? 'النتائج' : 'Results')}</h2><div class="grid" id="libGrid">${res.slice(0, state.lib.limit).map(topicCard).join('')}</div>${moreBtn(res.length - state.lib.limit)}` : `<div class="empty"><strong>${esc(T('noResults'))}</strong>${esc(T('noResultsHint'))}</div>`}`;
}
/** Typing only replaces the results, so the keyboard and the caret are never disturbed. */
function refreshResults() {
  const out = $('#libOut'); if (!out) return;
  state.lib.limit = LIB_PAGE; const res = libraryResults(); out.innerHTML = libraryOut(res);
  const clear = $('#libClear'); if (clear) clear.hidden = !state.lib.q;
  trackSearch('library', state.lib.q, res.length); observeReveal(); watchMore();
}
/** Appends the next page of cards instead of drawing the whole list again. */
function appendMore() {
  const grid = $('#libGrid'); const btn = $('#libMore'); if (!grid || !btn) return;
  const res = libraryResults(); const from = state.lib.limit; state.lib.limit += LIB_PAGE;
  const focused = document.activeElement === btn; btn.remove();
  grid.insertAdjacentHTML('beforeend', res.slice(from, state.lib.limit).map(topicCard).join(''));
  grid.insertAdjacentHTML('afterend', moreBtn(res.length - state.lib.limit));
  if (focused) grid.children[from]?.focus({ preventScroll: true });
  observeReveal(); watchMore();
}
let moreObserver;
function watchMore() {
  moreObserver?.disconnect(); const btn = $('#libMore');
  if (!btn || !('IntersectionObserver' in window)) return;
  moreObserver = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) appendMore(); }, { rootMargin: '0px 0px 700px 0px' });
  moreObserver.observe(btn);
}
function viewLibrary() {
  const res = libraryResults();
  const counts = id => id === 'all' ? state.index.length : state.index.filter(t => t.group === id).length;
  const g = GROUPS[state.lib.group];
  return `<section class="page-head"><div class="wrap">${g ? `<div class="cat-head"><span class="bubble-ring" style="--c:${g.color}"><span>${esc(g.icon)}</span></span><div><span class="kicker" style="color:#9BE3FF">${esc(T('libraryTitle'))}</span><h1>${esc(L(g))}</h1></div></div>` : `<h1>${esc(T('libraryTitle'))}</h1>`}<p>${esc(T('libraryLead'))}</p></div></section>
  <section class="wrap page-tools">
    <label class="searchbar">${icon.search}<input id="libQ" type="search" value="${esc(state.lib.q)}" placeholder="${esc(T('libSearch'))}" aria-label="${esc(T('libSearch'))}" autocomplete="off"><button class="clear" type="button" id="libClear" aria-label="${esc(T('clear'))}" ${state.lib.q ? '' : 'hidden'}>×</button></label>
    <div class="filters" role="group">${[['all', { ar: T('all'), en: T('all'), icon: '✦' }], ...Object.entries(GROUPS)].map(([id, gg]) => `<button class="filter${state.lib.group === id && !state.lib.savedOnly ? ' active' : ''}" type="button" data-group="${id}"><span aria-hidden="true">${esc(gg.icon)}</span>${esc(L(gg))}<small>${counts(id)}</small></button>`).join('')}<button class="filter${state.lib.savedOnly ? ' active' : ''}" type="button" id="savedOnly">★ ${esc(T('saved'))}<small>${state.saved.size}</small></button></div>
    <div id="libOut">${libraryOut(res)}</div>
  </section>`;
}

function filteredVideos() {
  const q = norm(state.vid.q).trim();
  return state.managed.videos.filter(v => (state.vid.spec === 'all' || v.topicId === state.vid.spec) && (!q || norm([v.titleAr, v.titleEn, specOf(v), SPECIALTIES[v.topicId]?.en].join(' ')).includes(q)));
}
function filteredDoctors() {
  const q = norm(state.doc.q).trim();
  return state.managed.doctors.filter(d => !q || norm([d.nameAr, d.nameEn, d.specialtyAr, d.specialtyEn, d.highlightsAr, d.highlightsEn].join(' ')).includes(q));
}
function viewVideos() {
  const vids = state.managed.videos;
  const specs = [...new Set(vids.map(v => v.topicId).filter(id => SPECIALTIES[id]))];
  const list = filteredVideos();
  const feat = list[0]; const face = feat && videoPoster(feat);
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('videosTitle'))}</h1><p>${esc(T('videosLead'))}</p></div></section>
  <section class="wrap page-tools">
    <label class="searchbar">${icon.search}<input id="vidQ" type="search" value="${esc(state.vid.q)}" placeholder="${esc(T('vSearch'))}" aria-label="${esc(T('vSearch'))}" autocomplete="off"></label>
    <div class="filters">${[['all', T('all')], ...specs.map(s => [s, L(SPECIALTIES[s])])].map(([id, l]) => `<button class="filter${state.vid.spec === id ? ' active' : ''}" type="button" data-spec="${esc(id)}">${esc(l)}</button>`).join('')}</div>
    ${feat ? `<button class="featured-video reveal" type="button" data-video="${esc(feat.id)}" style="margin-top:8px">${face ? `<img class="stage-bg" src="${esc(face)}" alt="" referrerpolicy="no-referrer"><img class="fv-pic" src="${esc(face)}" alt="" referrerpolicy="no-referrer">` : ''}<span class="play" aria-hidden="true">${icon.play}</span><div class="fv-in"><small>${esc(T('featured'))} • ${esc(specOf(feat))}</small><h3>${esc(vTitle(feat))}</h3></div></button>` : ''}
    <div class="result-line"><span>${esc(T('videosN')(list.length))}</span></div>
    ${list.length ? `<h2 class="sr-only">${esc(state.lang === 'ar' ? 'النتائج' : 'Results')}</h2><div class="grid vgrid">${list.slice(1).map(videoCard).join('')}</div>` : `<div class="empty"><strong>${esc(T('noResults'))}</strong></div>`}
  </section>`;
}

function viewDoctors() {
  const list = filteredDoctors();
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('doctorsTitle'))}</h1><p>${esc(T('doctorsLead'))}</p></div></section>
  <section class="wrap page-tools"><label class="searchbar">${icon.search}<input id="docQ" type="search" value="${esc(state.doc.q)}" placeholder="${esc(T('dSearch'))}" aria-label="${esc(T('dSearch'))}" autocomplete="off"></label>
  <div class="result-line"><span>${esc(T('doctorsN')(list.length))}</span></div>
  <h2 class="sr-only">${esc(state.lang === 'ar' ? 'النتائج' : 'Results')}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">${list.map(doctorCard).join('')}</div></section>`;
}

function viewDays() {
  const cal = buildCalendar(); const now = today();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 12); const end = new Date(now.getFullYear() + 1, now.getMonth(), 0, 12);
  const strip = Array.from({ length: 21 }, (_, i) => addDays(now, i - 2));
  const onDay = d => cal.filter(i => diffDays(i.start, d) === 0 && i.len <= 10);
  const sel = state.daysSel ? new Date(state.daysSel) : null;
  const { main, extra } = spotlight();
  const upcoming = cal.filter(i => (i.start >= start && i.start <= end) || (i.len > 1 && i.start < start && i.end >= now));
  const months = []; upcoming.forEach(i => { const k = `${i.start.getFullYear()}-${i.start.getMonth()}`; let m = months.find(x => x.k === k); if (!m) months.push(m = { k, d: i.start, items: [] }); m.items.push(i); });
  const selItems = sel ? cal.filter(i => i.start <= sel && i.end >= sel) : [];
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('daysTitle'))}</h1><p>${esc(T('daysLead'))}</p></div></section>
  <section class="wrap page-tools">
    <div class="datestrip" role="group" aria-label="${esc(T('next14'))}">${strip.map(d => { const ev = onDay(d)[0]; const isT = diffDays(d, now) === 0; return `<button type="button" class="dday${ev ? ' has' : ''}${isT ? ' today' : ''}${sel && diffDays(d, sel) === 0 ? ' sel' : ''}" data-day="${d.toISOString()}" style="--c:${esc(ev?.ev.color || '#0078BF')}"><small>${esc(fmtDate(d, { weekday: 'short' }))}</small><b>${d.getDate()}</b><i></i></button>`; }).join('')}</div>
    ${sel ? `<div class="month-block"><h3>${esc(fmtDate(sel, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>${selItems.length ? `<div class="events">${selItems.map(i => eventCard(i)).join('')}</div>` : `<div class="empty">${esc(T('nothingToday'))}</div>`}</div>` : ''}
    ${!sel && main ? `<div class="month-block"><h3>${esc(T('todayKicker'))}</h3><div class="events">${[main, ...extra].map(i => eventCard(i)).join('')}</div></div>` : ''}
    ${months.map(m => `<div class="month-block"><h3>${esc(fmtDate(m.d, { month: 'long', year: 'numeric' }))}</h3><div class="events">${m.items.map(i => eventCard(i, { rel: diffDays(i.start, now) > -30 && diffDays(i.start, now) < 30 })).join('')}</div></div>`).join('')}
  </section>`;
}

/* ---------------- Privacy ---------------- */
const PRIVACY = {
  ar: { title: 'خصوصيتك', lead: 'وش نجمع، ومين يشوفه، وكم نحتفظ فيه — بكلام واضح.', updated: 'آخر تحديث: ديسمبر 2026', items: [
    ['بدون تسجيل', 'تقدر تستخدم المنصة كاملة بدون حساب وبدون ما تعطينا اسمك.'],
    ['قياس الزيارات', 'نسجّل الزيارة بدون اسمك وبدون عنوان جهازك (IP): المدينة التقريبية، نوع الجهاز والمتصفح، اللغة، المواضيع والفيديوهات اللي فتحتها وكلمات البحث. نستخدم رمزًا يتغير كل يوم، وتفاصيل الزيارة تنحذف تلقائيًا بعد حوالي 90 يومًا. إذا كان متصفحك مفعّل عليه «عدم التتبع» أو «التحكم في الخصوصية» ما نسجّل زيارتك.'],
    ['على جهازك فقط', 'المواضيع اللي تحفظها، وخطتك وتقدمك فيها، ورقم غرفتك من الكود، تبقى على جهازك وما توصل لنا. رقم الغرفة يوصلنا فقط إذا أرسلت رسالة وهو مكتوب فيها.'],
    ['رسائل صوت المريض', 'الاسم ورقم الجوال اختياريان. رسالتك وأي صورة أو تسجيل صوتي ترفقه يشوفها فقط فريق تجربة المريض ومدير المنصة في المستشفى. رقم المتابعة يعرض حالة الرسالة ورد المستشفى فقط، فلا تشارك الرقم مع أحد.'],
    ['كم نحتفظ بها', 'بعد إغلاق الرسالة بسنة (أو بعد 18 شهرًا من إرسالها إذا ما انقفلت)، نحذف تلقائيًا الاسم ورقم الجوال ورقم الغرفة والمرفق والملاحظات والرد، ونبقي نص الرسالة وتصنيفها فقط لتحسين الخدمة.'],
    ['الفيديوهات', 'فيديوهات أطبائنا تشتغل داخل المنصة بدون ملفات تعريف، وملفاتها محفوظة على GitHub وCloudflare. إذا تعذّر تشغيل فيديو نفتحه من Google Drive، ووقتها قد تحفظ Google ملفات تعريف (Cookies) حسب سياستها.'],
    ['حقوقك', 'تقدر تطلب حذف رسالتك أو بياناتك قبل هذه المدة عن طريق قسم علاقات المرضى في المستشفى، مع رقم المتابعة.'],
  ] },
  en: { title: 'Your privacy', lead: 'What we collect, who sees it, and how long we keep it — in plain words.', updated: 'Last updated: December 2026', items: [
    ['No sign-up', 'You can use the whole platform without an account and without giving your name.'],
    ['Visit counting', 'We record visits without your name or your device address (IP): approximate city, device and browser type, language, the topics and videos you opened, and search words. We use a code that changes every day, and visit details are deleted automatically after about 90 days. If your browser has "Do Not Track" or "Global Privacy Control" on, we do not record your visit.'],
    ['On your device only', 'Saved topics, your plan and progress, and the room number from the code stay on your device and never reach us. We get the room number only if you send a message that includes it.'],
    ['Patient voice messages', 'Name and mobile number are optional. Your message and any photo or voice recording you attach are seen only by the hospital\'s patient experience team and the platform manager. The reference number shows only the status and the hospital\'s reply, so do not share it with others.'],
    ['How long we keep them', 'One year after a message is closed (or 18 months after it was sent if it was never closed), we automatically delete the name, mobile number, room number, attachment, notes and reply, and keep only the message text and its category to improve our service.'],
    ['Videos', 'Our doctors\' videos play inside this site without cookies, from files kept on GitHub and Cloudflare. If one cannot play, we open it from Google Drive, and Google may then set cookies under its own policy.'],
    ['Your rights', 'You can ask for your message or details to be deleted sooner through the hospital\'s patient relations office, with your reference number.'],
  ] },
};
function viewPrivacy() {
  const p = PRIVACY[state.lang];
  return `<section class="page-head"><div class="wrap"><h1>${esc(p.title)}</h1><p>${esc(p.lead)}</p></div></section>
  <section class="wrap page-tools privacy">${p.items.map(([h, t]) => `<div class="privacy-item"><h2>${esc(h)}</h2><p>${esc(t)}</p></div>`).join('')}<p class="muted">${esc(p.updated)}</p></section>`;
}
function voiceHelp() {
  const links = [...helpLinks(), ...contactLinks()];
  return links.length ? `<div class="sos-strip help-strip">${links.map(h => helpAnchor(h, 'hosp')).join('')}</div>` : '';
}
/** No server behind this copy: say so plainly instead of showing a form that goes nowhere. */
function viewVoiceSoon() {
  const way = (ic, title, hint, href) => `<${href ? `a href="${href}"` : 'div'} class="soon-way"><span aria-hidden="true">${ic}</span><span><b>${esc(title)}</b><small>${esc(hint)}</small></span></${href ? 'a' : 'div'}>`;
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('voiceTitleFull'))}</h1><p>${esc(T('soonTitle'))}</p></div></section>
  <section class="wrap page-tools">
    <div class="soon-card reveal"><h2>${esc(T('soonTitle'))}</h2><p>${esc(T('soonBody'))}</p>
      <div class="soon-ways">${way('🔔', T('soonNurse'), T('soonNurseHint'))}${way('🤝', T('soonRelations'), T('soonRelationsHint'))}${way('☎️', T('soonMoh'), T('soonMohHint'), 'tel:937')}</div></div>
    ${voiceHelp()}
    <div class="section"><div class="section-head"><div><span class="kicker">${esc(T('voiceTrack'))}</span><h2>${esc(T('trackTitle'))}</h2></div></div><div class="empty">${esc(T('soonTrack'))}</div></div>
    <p class="safety-note">${esc(T('safety'))}</p>
  </section>`;
}
function viewVoice(params = new URLSearchParams()) {
  if (STATIC) return viewVoiceSoon();
  const ref = params.get('ref') || '';
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('voiceTitleFull'))}</h1><p>${esc(T('voiceLead'))}</p></div></section>
  <section class="wrap page-tools">
    <div class="voice-cta reveal"><div><h2>${esc(T('voiceTitle'))}</h2><p>${esc(T('voiceBody'))}</p><div class="voice-actions" style="margin-top:16px"><button class="btn btn-primary" type="button" data-open-voice>${icon.chat}${esc(T('voiceStart'))}</button></div></div>
    <div class="voice-steps"><div><b>01</b><span>${esc(T('vs1'))}</span></div><div><b>02</b><span>${esc(T('vs2'))}</span></div><div><b>03</b><span>${esc(T('vs3'))}</span></div></div></div>
    <div class="section"><div class="section-head"><div><span class="kicker">${esc(T('voiceTrack'))}</span><h2>${esc(T('trackTitle'))}</h2></div></div>
      <form id="trackForm" class="searchbar" style="padding:6px 6px 6px 14px">${icon.search}<input id="trackRef" dir="ltr" value="${esc(ref)}" placeholder="${esc(T('trackPh'))}" aria-label="${esc(T('trackPh'))}" autocomplete="off" style="text-align:start"><button class="btn btn-navy" type="submit" style="padding:10px 18px">${esc(T('trackBtn'))}</button></form>
      <div id="trackOut"></div>
    </div>
    ${voiceHelp()}
    <p class="safety-note">${esc(T('safety'))}</p>
  </section>${winsHTML(false)}`;
}

/* ---------------- Router ---------------- */
function parseHash() {
  const h = location.hash || '#/';
  const legacy = h.match(/^#topic=([^&]+)/); if (legacy) return { view: state.view || 'home', topic: decodeURIComponent(legacy[1]), params: new URLSearchParams() };
  const [path, qs] = h.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');
  if (parts[0] === 'r') { room.set(decodeURIComponent(parts[1] || '')); history.replaceState(null, '', `${location.pathname}${location.search}#/`); return { view: 'home', params }; }
  if (parts[0] === 'plan') { state.planId = PLANS[parts[1]] ? parts[1] : ''; if (state.planId) store.set('hh-plan', state.planId); return { view: 'plan', params }; }
  if (parts[0] === 'topic' && parts[1]) return { view: null, topic: decodeURIComponent(parts[1]), params };
  if (parts[0] === 'video' && parts[1]) return { view: null, video: decodeURIComponent(parts[1]), params };
  if (parts[0] === 'doctor' && parts[1]) return { view: null, doctor: decodeURIComponent(parts[1]), params };
  return { view: ['library', 'videos', 'doctors', 'days', 'voice', 'privacy'].includes(parts[0]) ? parts[0] : 'home', params };
}
let rendered = false;
function route() {
  const r = parseHash();
  if (r.view) {
    closeTopic(true); closeVideo(true); closeVoice();
    if (r.view === 'library') { if (r.params.has('g')) { state.lib.group = GROUPS[r.params.get('g')] ? r.params.get('g') : 'all'; state.lib.savedOnly = false; } if (r.params.has('q')) state.lib.q = r.params.get('q'); state.lib.limit = LIB_PAGE; }
    const moved = rendered; renderView(r.view, r.params); track('page', r.view);
    // Screen readers land on the new page title instead of hearing the whole page again.
    if (moved) { const h = $('#app h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  } else {
    if (!rendered) renderView(state.view || 'home', new URLSearchParams());
    if (r.topic) openTopic(r.topic);
    if (r.video) openVideo(r.video);
    if (r.doctor) openDoctor(r.doctor);
  }
}
function renderView(view, params) {
  state.view = view; rendered = true; if (view !== 'home') { townSeen?.disconnect(); town3d?.api.run(false); }
  const html = { home: viewHome, library: viewLibrary, videos: viewVideos, doctors: viewDoctors, days: viewDays, voice: viewVoice, privacy: viewPrivacy, plan: viewPlan }[view](params);
  $('#app').innerHTML = html;
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === view));
  wireView(view, params);
  observeReveal();
}
function observeReveal() {
  const els = $$('.reveal:not(.in)');
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px 120px 0px' });
  els.forEach(e => io.observe(e));
  // Safety net: never leave content hidden (slow devices, fast flings, print).
  setTimeout(() => { els.forEach(e => e.classList.add('in')); io.disconnect(); }, 2500);
}
function rerenderLibraryGrid() {
  const y = window.scrollY; const focus = document.activeElement?.id; const caret = document.activeElement?.selectionStart;
  renderView('library', new URLSearchParams());
  window.scrollTo(0, y);
  if (focus) { const el = $(`#${focus}`); if (el) { el.focus(); if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret); } }
}
function wireView(view) {
  const app = $('#app');
  app.onclick = e => {
    const tb = e.target.closest('[data-topic]'); if (tb) { location.hash = `#/topic/${tb.dataset.topic}`; return; }
    const vb = e.target.closest('[data-video]'); if (vb) { location.hash = `#/video/${vb.dataset.video}`; return; }
    const db = e.target.closest('[data-doctor]'); if (db) { const d = state.managed.doctors.find(x => String(x.id) === db.dataset.doctor); track('doctor', db.dataset.doctor); const v = d && videosForDoctor(d)[0]; if (d) location.hash = v ? `#/video/${v.id}` : `#/doctor/${d.id}`; return; }
    const ov = e.target.closest('[data-open-voice]'); if (ov) { openVoice(ov.dataset.openVoice); return; }
    if (e.target.closest('[data-room-clear]')) { room.set(''); renderView('home', new URLSearchParams()); return; }
    if (e.target.closest('[data-plan-reset]')) { const mine = new Set(PLANS[state.planId]?.topics || []); store.set('hh-read', [...readSet()].filter(x => !mine.has(x))); toast(P('resetDone')); renderView('plan', new URLSearchParams()); return; }
    const sg = e.target.closest('[data-suggest]'); if (sg) { location.hash = `#/library?q=${encodeURIComponent(sg.dataset.suggest)}&g=all`; return; }
    const gb = e.target.closest('[data-group]'); if (gb) { state.lib.group = gb.dataset.group; state.lib.savedOnly = false; state.lib.limit = LIB_PAGE; history.replaceState(null, '', `#/library?g=${gb.dataset.group}`); rerenderLibraryGrid(); return; }
    if (e.target.closest('#savedOnly')) { state.lib.savedOnly = !state.lib.savedOnly; state.lib.limit = LIB_PAGE; rerenderLibraryGrid(); return; }
    if (e.target.closest('#libMore')) { appendMore(); return; }
    if (e.target.closest('#libClear')) { state.lib.q = ''; const q = $('#libQ'); if (q) { q.value = ''; q.focus(); } refreshResults(); return; }
    const sp = e.target.closest('[data-spec]'); if (sp) { state.vid.spec = sp.dataset.spec; renderView('videos'); return; }
    const dd = e.target.closest('[data-day]'); if (dd) { const v = dd.dataset.day; state.daysSel = state.daysSel === v ? null : v; const y = window.scrollY; renderView('days'); window.scrollTo(0, y); return; }
  };
  if (view === 'home') {
    wireTown(); wireShow();
    $('#heroSearch')?.addEventListener('submit', e => { e.preventDefault(); const q = $('#heroQ').value.trim(); location.hash = `#/library?g=all&q=${encodeURIComponent(q)}`; });
  }
  if (view === 'library') {
    let timer; $('#libQ')?.addEventListener('input', e => { clearTimeout(timer); timer = setTimeout(() => { state.lib.q = e.target.value; refreshResults(); }, 80); });
    if (state.lib.q) trackSearch('library', state.lib.q, libraryResults().length);
    watchMore();
  }
  if (view === 'videos') { let timer; $('#vidQ')?.addEventListener('input', e => { clearTimeout(timer); timer = setTimeout(() => { state.vid.q = e.target.value; const c = e.target.selectionStart; renderView('videos'); const el = $('#vidQ'); el.focus(); el.setSelectionRange(c, c); trackSearch('videos', state.vid.q, filteredVideos().length); }, 220); }); }
  if (view === 'doctors') { let timer; $('#docQ')?.addEventListener('input', e => { clearTimeout(timer); timer = setTimeout(() => { state.doc.q = e.target.value; const c = e.target.selectionStart; renderView('doctors'); const el = $('#docQ'); el.focus(); el.setSelectionRange(c, c); trackSearch('doctors', state.doc.q, filteredDoctors().length); }, 220); }); }
  if (view === 'voice') {
    $('#trackForm')?.addEventListener('submit', e => { e.preventDefault(); trackRef($('#trackRef').value); });
    if ($('#trackRef')?.value) trackRef($('#trackRef').value);
  }
}

/* ---------------- Topic experience ---------------- */
function lockBody(on) {
  document.body.classList.toggle('locked', on); townSync();
  ['#topbar', '#announce', '#app', '.site-footer', '.tabbar'].forEach(sel => { const el = $(sel); if (el) el.inert = on; });
}
async function loadTopic(id) {
  if (state.full.has(id)) return state.full.get(id);
  const t = await getJSON(`content/topics/${encodeURIComponent(id)}.json?v=${CONTENT_VERSION}`, { attempts: 2 });
  state.full.set(id, t); return t;
}
async function openTopic(id) {
  const meta = state.byId.get(id); if (!meta) { if (state.managedReady) toast(T('noResults')); else state.pending = true; return; }
  state.lastFocus = document.activeElement;
  stopSpeech();
  $('#sheetBackdrop').hidden = false; $('#topicSheet').hidden = false; lockBody(true);
  $('#topicBody').innerHTML = `<div class="skeleton" style="margin:18px"></div>`;
  updateSaveBtn(id);
  try {
    const t = await loadTopic(id);
    state.topic = { ...meta, ...t }; state.story = 0; state.quiz = { i: 0, score: 0, answered: false, done: false };
    renderTopic(); track('topic', id);
    $('#topicSheet').scrollTop = 0; $('#closeTopic').focus();
  } catch { $('#topicBody').innerHTML = `<div class="empty" style="margin:18px"><strong>${esc(T('offline'))}</strong></div>`; }
}
function closeTopic(silent) {
  if ($('#topicSheet').hidden) return;
  stopSpeech();
  $('#topicSheet').hidden = true; if ($('#voiceSheet').hidden && $('#videoSheet').hidden) { $('#sheetBackdrop').hidden = true; lockBody(false); }
  state.topic = null;
  if (!silent && /^#\/?topic\//.test(location.hash)) history.pushState(null, '', state.view === 'home' ? '#/' : `#/${state.view}`);
  state.lastFocus?.focus?.();
}
function updateSaveBtn(id) { const b = $('#saveTopic'); const on = state.saved.has(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? T('savedIt') : T('saveIt')); }
function toggleSave() {
  const id = state.topic?.id; if (!id) return;
  if (state.saved.has(id)) state.saved.delete(id); else state.saved.add(id);
  store.set('hh-saved', [...state.saved]); updateSaveBtn(id); toast(state.saved.has(id) ? `★ ${T('savedIt')}` : T('saveIt'));
  const sb = $('#doneSave'); if (sb) sb.textContent = state.saved.has(id) ? `★ ${T('savedIt')}` : `☆ ${T('saveIt')}`;
}
async function shareTopic() {
  if (!state.topic) return;
  const url = `${location.origin}${location.pathname}#/topic/${state.topic.id}`;
  try { if (navigator.share) await navigator.share({ title: L(state.topic.title), text: L(state.topic.summary), url }); else { await navigator.clipboard.writeText(url); toast(T('copied')); } track('share', state.topic?.id); } catch { /* cancelled */ }
}
function storyHTML() {
  const t = state.topic; const s = t.stories || []; const i = state.story; const st = s[i] || {};
  const kinds = T('kind'); const kIcon = { intro: '👋', know: '💡', do: '✅', avoid: '⛔', danger: '🚨', tip: '🌟' };
  return `<div class="story k-${esc(st.kind || 'know')}" id="story">
    <div class="story-progress" aria-hidden="true">${s.map((x, j) => `<i class="k-${esc(x.kind)} ${j < i ? 'done' : j === i ? 'now' : ''}"></i>`).join('')}</div>
    <div class="story-stage" id="storyStage">
      <button class="story-tap left" type="button" tabindex="-1" aria-label="${esc(state.lang === 'ar' ? T('next') : T('prev'))}" data-tap="left"></button>
      <button class="story-tap right" type="button" tabindex="-1" aria-label="${esc(state.lang === 'ar' ? T('prev') : T('next'))}" data-tap="right"></button>
      <div class="story-slide" style="--from:${state.dir === -1 ? '-24px' : '24px'}">
        <span class="story-kind"><span class="ki" aria-hidden="true">${kIcon[st.kind] || '💡'}</span>${esc(kinds[st.kind] || '')}</span>
        <h3>${esc(L(st.title))}</h3>
        ${L(st.text) ? `<p class="lead">${esc(L(st.text))}</p>` : ''}
        ${LA(st.points).length ? `<ul class="story-points">${LA(st.points).map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>
    <div class="story-nav"><button class="prev" type="button" data-story="-1" ${i === 0 ? 'disabled style="opacity:.4"' : ''}>${esc(T('prev'))}</button><span class="count">${esc(T('of')(i + 1, s.length))}</span><button class="next" type="button" data-story="1">${esc(i === s.length - 1 ? T('finish') : T('next'))}</button></div>
  </div>`;
}
function quizHTML() {
  const t = state.topic; const qs = t.quiz || []; const q = state.quiz;
  if (!qs.length) return '';
  if (q.done) {
    const p = Math.round((q.score / qs.length) * 100);
    return `<div class="quiz"><div class="score"><div class="ring" style="--p:${p}"><span>${q.score}/${qs.length}</span></div><b style="color:var(--ink);font-size:1.2rem">${esc(q.score === qs.length ? T('qGreat') : T('qGood'))}</b><div style="margin-top:12px"><button class="btn btn-light" type="button" data-quiz="retry">${esc(T('qRetry'))}</button></div></div></div>`;
  }
  const item = qs[q.i]; const opts = LA(item.options);
  return `<div class="quiz"><div class="quiz-foot"><span>${esc(T('of')(q.i + 1, qs.length))}</span><span>⭐ ${q.score}</span></div><div class="quiz-q">${esc(L(item.q))}</div>
    <div class="quiz-opts">${opts.map((o, j) => `<button type="button" data-opt="${j}" ${q.answered ? 'disabled' : ''} class="${q.answered ? (j === item.answer ? 'right' : (j === q.picked ? 'wrong' : '')) : ''}"><span class="l">${(state.lang === 'ar' ? 'أبجدهو' : 'ABCDEF')[j] || j + 1}</span>${esc(o)}${q.answered && j === item.answer ? `<b class="qmark">✓ ${state.lang === 'ar' ? 'الإجابة الصحيحة' : 'Correct answer'}</b>` : q.answered && j === q.picked ? `<b class="qmark">✗ ${state.lang === 'ar' ? 'إجابتك' : 'Your answer'}</b>` : ''}</button>`).join('')}</div>
    ${q.answered ? `<div class="quiz-explain">${q.picked === item.answer ? '✅ ' : '💡 '}${esc(L(item.explain))}</div><div class="quiz-foot"><span></span><button type="button" data-quiz="next">${esc(q.i === qs.length - 1 ? T('qResult') : T('qNext'))}</button></div>` : ''}
  </div>`;
}
function renderTopic() {
  const t = state.topic; const g = GROUPS[t.group] || {};
  const checks = LA(t.checklist); const checked = new Set(store.get(`hh-check-${t.id}`, []));
  const credit = topicImg(t) === state.base.find(x => x.id === t.id)?.image ? state.media.credits?.[t.id] : null;
  const related = state.index.filter(x => x.group === t.group && x.id !== t.id).slice(0, 4);
  const specs = specialtiesForTopic(t); const vids = state.managed.videos.filter(v => v.topicId === t.id).concat(state.managed.videos.filter(v => v.topicId !== t.id && specs.includes(v.topicId))).slice(0, 4);
  let n = 0; const num = () => `<span class="num">${++n}</span>`;
  $('#topicBody').innerHTML = `
    <header class="t-hero">${imgTag(topicImg(t), L(t.title), '', 'loading="eager"')}<div class="t-hero-in"><span class="badge" style="background:${esc(g.color)}cc">${esc(g.icon)} ${esc(L(g))}</span><h1 id="topicTitle">${esc(L(t.title))}</h1><p>${esc(L(t.summary))}</p>
      <div class="t-meta"><span>${icon.clock}${esc(T('minutes')(t.minutes || 3))}</span><span>📖 ${esc(T('stories')((t.stories || []).length))}</span></div></div></header>
    <div class="listen-bar"><button type="button" id="listenBtn">${icon.speaker}<span>${esc(T('listen'))}</span></button><small>${esc(T('listenHint'))}</small></div>
    ${gistHTML(t)}
    <div id="clinical" aria-live="polite">${clinicalHTML(t)}</div>
    <section class="t-section"><h2>${num()}${esc(T('secStory'))}</h2><div id="storyWrap">${storyHTML()}</div></section>
    ${(t.myths || []).length ? `<section class="t-section"><h2>${num()}${esc(T('secMyth'))}</h2><div class="myths">${t.myths.map((m, j) => `<button class="flip" type="button" data-flip="${j}" aria-pressed="false"><div class="flip-in"><div class="flip-face flip-front"><span class="tag">🤔 ${esc(T('myth'))}</span><p>${esc(L(m.myth))}</p><small>${esc(T('mythTap'))}</small></div><div class="flip-face flip-back"><span class="tag">✅ ${esc(T('fact'))}</span><p>${esc(L(m.fact))}</p></div></div></button>`).join('')}</div></section>` : ''}
    ${(t.quiz || []).length ? `<section class="t-section"><h2>${num()}${esc(T('secQuiz'))}</h2><div id="quizWrap">${quizHTML()}</div></section>` : ''}
    ${checks.length ? `<section class="t-section"><h2>${num()}${esc(T('secCheck'))}</h2><div class="progress-line"><i id="checkBar" style="width:${Math.round(checked.size / checks.length * 100)}%"></i></div><p class="muted" id="checkTxt" style="margin-bottom:8px">${esc(T('checkDone')(checked.size, checks.length))}</p><div class="checklist">${checks.map((c, j) => `<label class="check"><input type="checkbox" data-check="${j}" ${checked.has(j) ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div></section>` : ''}
    ${LA(t.redFlags).length ? `<section class="t-section"><div class="redflags"><h3>🚨 ${esc(T('secRed'))}</h3><ul>${LA(t.redFlags).map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="call-row"><a href="tel:997"><b>997</b><span>${esc(T('sos997'))}</span></a><a class="moh" href="tel:937"><b>937</b><span>${esc(T('sos937'))}</span></a>${helpLinks().filter(h => !h.href.startsWith('mailto:')).map(h => helpAnchor(h, 'moh')).join('')}</div><p class="inpatient-note">🔔 ${esc(T('inpatient'))}</p></div></section>` : ''}
    ${vids.length ? `<section class="t-section"><h2>${num()}${esc(T('secVideos'))}</h2><div class="rail">${vids.map(videoCard).join('')}</div></section>` : ''}
    ${related.length ? `<section class="t-section"><h2>${num()}${esc(T('secRelated'))}</h2><div class="rail">${related.map(topicCard).join('')}</div></section>` : ''}
    ${(t.sources || []).length ? `<section class="t-section"><h2>${num()}${esc(T('secSources'))}</h2><div class="sources">${t.sources.map(s => `<a href="${esc(safeUrl(s.url) || '#')}" target="_blank" rel="noopener noreferrer">${icon.link}${esc(s.name)}</a>`).join('')}</div>${credit ? `<p class="credit">${esc(T('imgCredit'))} ${esc(credit.creator || '')}${credit.license ? ` — ${esc(credit.license)}` : ''}${credit.landing ? ` · <a href="${esc(safeUrl(credit.landing) || '#')}" target="_blank" rel="noopener noreferrer">${esc(credit.source || 'source')}</a>` : ''}</p>` : ''}</section>` : ''}
    ${askHTML()}
    <div id="planNext">${planNextHTML(t.id)}</div>
    <div class="done-card"><h3>🎉 ${esc(T('doneTitle'))}</h3><p>${esc(T('doneBody'))}</p><div class="chips"><button class="chip" type="button" id="doneSave">${state.saved.has(t.id) ? `★ ${esc(T('savedIt'))}` : `☆ ${esc(T('saveIt'))}`}</button><button class="chip" type="button" id="doneShare">↗ ${esc(T('shareIt'))}</button><a class="chip wa" id="doneWa" href="${esc(waLink(t))}" target="_blank" rel="noopener">${esc(P('wa'))}</a></div></div>`;
  $$('#topicBody .reveal').forEach(e => e.classList.add('in'));
  wireTopic();
}
function goStory(d) {
  const s = state.topic.stories || [];
  if (d > 0 && state.story >= s.length - 1) { const q = $('#quizWrap') || $('.myths'); (q || $('.done-card'))?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  state.dir = d; state.story = Math.max(0, Math.min(s.length - 1, state.story + d));
  const hadFocus = $('#storyWrap').contains(document.activeElement) ? document.activeElement.dataset.story : null;
  $('#storyWrap').innerHTML = storyHTML();
  if (state.story === s.length - 1) markRead(state.topic.id);
  if (hadFocus) ($(`#storyWrap [data-story="${hadFocus}"]`) || $('#storyWrap [data-story]'))?.focus({ preventScroll: true });
}
function wireTopic() {
  const body = $('#topicBody');
  body.onclick = e => {
    const sb = e.target.closest('[data-story]'); if (sb) { goStory(+sb.dataset.story); return; }
    const tap = e.target.closest('[data-tap]'); if (tap) { const forward = (tap.dataset.tap === 'left') === (state.lang === 'ar'); goStory(forward ? 1 : -1); return; }
    const fl = e.target.closest('[data-flip]'); if (fl) { fl.classList.toggle('on'); fl.setAttribute('aria-pressed', String(fl.classList.contains('on'))); return; }
    const op = e.target.closest('[data-opt]'); if (op && !state.quiz.answered) { const item = state.topic.quiz[state.quiz.i]; state.quiz.picked = +op.dataset.opt; state.quiz.answered = true; if (state.quiz.picked === item.answer) state.quiz.score += 1; $('#quizWrap').innerHTML = quizHTML(); $('#quizWrap [data-quiz]')?.focus({ preventScroll: true }); return; }
    const qz = e.target.closest('[data-quiz]'); if (qz) {
      if (qz.dataset.quiz === 'retry') state.quiz = { i: 0, score: 0, answered: false, done: false };
      else if (state.quiz.i >= state.topic.quiz.length - 1) { state.quiz.done = true; track('quiz', state.topic.id); markRead(state.topic.id); if (state.quiz.score === state.topic.quiz.length) confetti(); }
      else { state.quiz.i += 1; state.quiz.answered = false; state.quiz.picked = null; }
      $('#quizWrap').innerHTML = quizHTML(); ($('#quizWrap [data-opt]') || $('#quizWrap [data-quiz]'))?.focus({ preventScroll: true }); return;
    }
    const tb = e.target.closest('[data-topic]'); if (tb) { location.hash = `#/topic/${tb.dataset.topic}`; return; }
    const vb = e.target.closest('[data-video]'); if (vb) { location.hash = `#/video/${vb.dataset.video}`; return; }
    if (e.target.closest('#doneSave')) { toggleSave(); return; }
    if (e.target.closest('#doneShare')) { shareTopic(); return; }
    if (e.target.closest('#doneWa')) { track('share', state.topic.id); return; }
    const clin = e.target.closest('[data-clin]')?.dataset.clin;
    if (clin) { const box = $('#clinical'); box.innerHTML = clinicalHTML(state.topic, clin === 'yes' ? 'show' : 'no'); (box.querySelector('figure') || box.querySelector('button'))?.focus({ preventScroll: true }); return; }
    if (e.target.closest('#copyAsk')) { navigator.clipboard?.writeText(P('q').map((q, i) => `${i + 1}. ${q}`).join('\n')).then(() => toast(T('copied')), () => {}); return; }
    if (e.target.closest('#listenBtn')) { toggleSpeech(); }
  };
  body.onchange = e => {
    const c = e.target.closest('[data-check]'); if (!c) return;
    const key = `hh-check-${state.topic.id}`; const set = new Set(store.get(key, []));
    if (c.checked) set.add(+c.dataset.check); else set.delete(+c.dataset.check);
    store.set(key, [...set]); const total = LA(state.topic.checklist).length;
    $('#checkBar').style.width = `${Math.round(set.size / total * 100)}%`; $('#checkTxt').textContent = T('checkDone')(set.size, total);
    if (set.size === total) confetti(24);
  };
  let sx = null;
  body.onpointerdown = e => { if (e.target.closest('#storyStage')) sx = e.clientX; };
  body.onpointerup = e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) { const forward = (dx > 0) === (state.lang === 'ar'); goStory(forward ? 1 : -1); } };
}
function confetti(n = 40) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; const colors = ['#00AFE9', '#0078BF', '#12A27A', '#E39A1B', '#E0559A', '#6C5DD3'];
  for (let i = 0; i < n; i += 1) { const p = document.createElement('i'); p.style.left = `${Math.random() * 100}%`; p.style.background = colors[i % colors.length]; p.style.animationDelay = `${Math.random() * .4}s`; p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2200);
}

/* ---------------- Speech ---------------- */
function narration(t) {
  const parts = [L(t.title), L(t.summary)];
  (t.stories || []).forEach(s => { parts.push(L(s.title), L(s.text), ...LA(s.points)); });
  if (LA(t.redFlags).length) parts.push(T('secRed'), ...LA(t.redFlags));
  let text = parts.filter(Boolean).join('. ').replace(/\s+/g, ' ');
  if (state.lang === 'ar') text = text.replace(/997/g, 'تسعة تسعة سبعة').replace(/937/g, 'تسعة ثلاثة سبعة').replace(/911/g, 'تسعة واحد واحد');
  return text;
}
function chunks(text, max = 220) { const out = []; let cur = ''; text.split(/(?<=[.!?؟؛:])\s+/).forEach(s => { if ((cur + ' ' + s).length > max && cur) { out.push(cur); cur = s; } else cur = `${cur} ${s}`.trim(); }); if (cur) out.push(cur); return out; }
function pickVoice(lang) { const vs = speechSynthesis.getVoices(); const sa = /saudi|majed|hamed|tarik|laila|zariyah|hamdan/i; return lang.startsWith('ar') ? (vs.find(v => v.lang === 'ar-SA' && sa.test(v.name)) || vs.find(v => v.lang === 'ar-SA') || vs.find(v => v.lang.startsWith('ar'))) : (vs.find(v => v.lang === 'en-US') || vs.find(v => v.lang.startsWith('en'))); }
function stopSpeech() { state.speech.on = false; state.speech.run += 1; if ('speechSynthesis' in window) speechSynthesis.cancel(); const b = $('#listenBtn'); if (b) { b.classList.remove('playing'); b.innerHTML = `${icon.speaker}<span>${esc(T('listen'))}</span>`; } }
function toggleSpeech() {
  if (!('speechSynthesis' in window)) { toast(T('audioNA')); return; }
  if (state.speech.on) { stopSpeech(); return; }
  const run = ++state.speech.run; state.speech.on = true; state.speech.chunks = chunks(narration(state.topic)); state.speech.i = 0;
  const b = $('#listenBtn'); b.classList.add('playing'); b.innerHTML = `${icon.stopI}<span>${esc(T('stop'))}</span>`;
  const lang = state.lang === 'ar' ? 'ar-SA' : 'en-US';
  const next = () => {
    if (!state.speech.on || run !== state.speech.run) return;
    if (state.speech.i >= state.speech.chunks.length) { stopSpeech(); return; }
    const u = new SpeechSynthesisUtterance(state.speech.chunks[state.speech.i]); u.lang = lang; u.voice = pickVoice(lang) || null; u.rate = state.lang === 'ar' ? .9 : .95;
    u.onend = () => { state.speech.i += 1; setTimeout(next, 40); }; u.onerror = ev => { if (['canceled', 'interrupted'].includes(ev.error)) return; state.speech.i += 1; setTimeout(next, 40); };
    speechSynthesis.speak(u);
  };
  speechSynthesis.cancel(); setTimeout(next, 60);
}

/* ---------------- Video ---------------- */
const frameHTML = (src, title) => `<iframe src="${esc(src)}" title="${esc(title)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
function playerHTML(v) {
  const p = videoSource(v);
  if (p.kind === 'drive' || p.kind === 'youtube') return frameHTML(p.src, vTitle(v));
  if (p.kind === 'file') return `<video controls playsinline preload="auto" poster="${esc(p.poster || videoPoster(v))}" aria-label="${esc(vTitle(v))}" src="${esc(p.src)}"></video><button class="big-play" type="button" aria-label="${esc(state.lang === 'ar' ? 'شغّل الفيديو' : 'Play the video')}">${icon.play}</button><i class="player-wait" aria-hidden="true"></i>`;
  return `<div class="player-na"><p>${esc(T('videoNA'))}</p>${p.kind === 'link' ? `<a class="btn btn-primary" href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${esc(T('openVideo'))}</a>` : ''}</div>`;
}
/** The box takes the video's own shape, so nothing is cropped or tiny, whatever is uploaded later. */
function playerShape(w, h) { const b = $('#videoBody'); if (!w || !h) return; b.style.setProperty('--ar', (w / h).toFixed(4)); b.classList.toggle('tall', w < h); }
function googleNote() { const n = $('#videoNote'); if (n) n.hidden = false; }
function wirePlayer(v) {
  const p = videoSource(v), box = $('#videoBody .player'), el = box.querySelector('video'); playerShape(...(p.tall ? [9, 16] : [16, 9]));
  if (p.kind === 'drive') { googleNote(); const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = () => { if (state.video === v) playerShape(im.naturalWidth, im.naturalHeight); }; im.src = `https://drive.google.com/thumbnail?id=${p.id}&sz=w200`; }
  if (p.kind === 'youtube') googleNote();
  if (!el) return;
  const more = [...(p.more || [])]; let timer = 0;
  const say = c => { box.classList.remove('is-wait', 'is-ready', 'is-on'); box.classList.add(c); };
  const start = () => { say('is-wait'); el.play().catch(e => { if (e.name === 'NotAllowedError' && el.isConnected) say('is-ready'); }); };
  const next = () => {
    clearTimeout(timer); if (!el.isConnected) return;
    if (more.length) { el.src = more.shift(); watch(); start(); return; }
    if (p.frame) { box.innerHTML = frameHTML(p.frame, vTitle(v)); say('is-on'); googleNote(); return; }
    box.innerHTML = `<div class="player-na"><p>${esc(T('videoNA'))}</p></div>`;
  };
  // Nothing at all after 15 seconds means this address is blocked or down: try the next one.
  const watch = () => { clearTimeout(timer); timer = setTimeout(() => { if (el.isConnected && el.readyState === 0) next(); }, 15000); };
  el.onloadedmetadata = () => { clearTimeout(timer); playerShape(el.videoWidth, el.videoHeight); };
  el.onplaying = () => say('is-on'); el.onwaiting = () => { if (!el.ended) say('is-wait'); }; el.oncanplay = () => { if (box.classList.contains('is-wait') && !el.paused) say('is-on'); };
  el.onended = () => say('is-ready'); el.onerror = next; box.querySelector('.big-play').onclick = start;
  watch(); start();
}
function openVideo(id, again = false) {
  const v = state.managed.videos.find(x => String(x.id) === String(id)); if (!v) { if (!state.managedReady) state.pending = true; else { toast(T('noResults')); history.replaceState(null, '', '#/videos'); route(); } return; }
  if (!again) { state.lastFocus = document.activeElement; track('video', v.id); }
  state.video = v; const d = doctorForVideo(v);
  const topics = topicsForSpecialty(v.topicId).slice(0, 5);
  const nextList = state.managed.videos.filter(x => x.id !== v.id && (x.topicId === v.topicId)).concat(state.managed.videos.filter(x => x.id !== v.id && x.topicId !== v.topicId)).slice(0, 5);
  $('#videoBody').innerHTML = `<div class="video-stage">${/^assets/.test(videoPoster(v)) ? `<img class="stage-bg" src="${esc(videoPoster(v))}" alt="">` : ''}<div class="player">${playerHTML(v)}</div></div>
    <div class="video-info"><p class="video-note" id="videoNote" hidden>${esc(state.lang === 'ar' ? 'الفيديو مستضاف على Google، وقد تحفظ Google ملفات تعريف عند تشغيله.' : 'This video is hosted by Google, which may set cookies when it plays.')} <a href="#/privacy">${esc(PRIVACY[state.lang].title)}</a></p><span class="sp">${esc(specOf(v))}</span><h2 id="videoTitle">${esc(vTitle(v))}</h2>
      ${d ? `<div class="doc-mini">${doctorPhoto(d) ? `<img src="${esc(doctorPhoto(d))}" alt="" referrerpolicy="no-referrer" data-fb="hide">` : ''}<div><small>${esc(T('aboutDoctor'))}</small><b>${esc(dName(d))}</b><small>${esc(dSpec(d))}</small>${highlightChips(d, 6)}</div></div>${bookButton(d)}` : ''}
      ${topics.length ? `<div><small style="color:rgba(255,255,255,.7)">${esc(T('relatedTopics'))}</small><div class="chips" style="margin-top:6px">${topics.map(t => `<button class="chip" type="button" data-topic="${esc(t.id)}">${esc(t.icon || '')} ${esc(L(t.title))}</button>`).join('')}</div></div>` : ''}
      ${nextList.length ? `<div><small style="color:rgba(255,255,255,.7)">${esc(T('upNext'))}</small><div class="up-next" style="margin-top:6px">${nextList.map(x => `<button type="button" data-video="${esc(x.id)}">${videoPoster(x) ? `<img src="${esc(videoPoster(x))}" alt="" referrerpolicy="no-referrer" data-fb="hide">` : '<img alt="">'}<span><b>${esc(vTitle(x))}</b><br><small style="color:#9BE3FF">${esc(specOf(x))}</small></span></button>`).join('')}</div></div>` : ''}
    </div>`;
  $('#sheetBackdrop').hidden = false; $('#videoSheet').hidden = false; lockBody(true); $('#videoSheet').scrollTop = 0; $('#closeVideo').focus({ preventScroll: true }); wirePlayer(v);
  $('#videoBody').onclick = e => { const tb = e.target.closest('[data-topic]'); if (tb) { closeVideo(true); location.hash = `#/topic/${tb.dataset.topic}`; return; } const vb = e.target.closest('[data-video]'); if (vb) { location.hash = `#/video/${vb.dataset.video}`; } };
}
/** The page of a doctor who has no video yet: photo, specialty, booking, related topics. */
function openDoctor(id) {
  const d = state.managed.doctors.find(x => String(x.id) === String(id));
  if (!d) { if (!state.managedReady) state.pending = true; else { toast(T('noResults')); history.replaceState(null, '', '#/doctors'); route(); } return; }
  const v = videosForDoctor(d)[0]; if (v) { history.replaceState(null, '', `#/video/${v.id}`); openVideo(v.id); return; }
  state.lastFocus = document.activeElement; const p = doctorPhoto(d); const topics = d.topicId ? topicsForSpecialty(d.topicId).slice(0, 5) : [];
  $('#videoBody').classList.remove('tall');
  $('#videoBody').innerHTML = `<div class="video-info doc-page"><div class="portrait"><span aria-hidden="true">${esc(initials(dName(d)))}</span>${p ? `<img src="${esc(p)}" alt="" referrerpolicy="no-referrer" data-fb="remove">` : ''}</div>
      <span class="sp">${esc(dSpec(d))}</span><h2 id="videoTitle">${esc(dName(d))}</h2>${highlightChips(d, 6)}${bookButton(d)}
      ${topics.length ? `<div><small style="color:rgba(255,255,255,.7)">${esc(T('relatedTopics'))}</small><div class="chips" style="margin-top:6px">${topics.map(t => `<button class="chip" type="button" data-topic="${esc(t.id)}">${esc(t.icon || '')} ${esc(L(t.title))}</button>`).join('')}</div></div>` : ''}</div>`;
  $('#sheetBackdrop').hidden = false; $('#videoSheet').hidden = false; lockBody(true); $('#videoSheet').scrollTop = 0; $('#closeVideo').focus({ preventScroll: true });
  $('#videoBody').onclick = e => { const tb = e.target.closest('[data-topic]'); if (tb) { closeVideo(true); location.hash = `#/topic/${tb.dataset.topic}`; } };
}
function closeVideo(silent) {
  if ($('#videoSheet').hidden) return;
  $('#videoSheet').hidden = true; $('#videoBody').innerHTML = ''; state.video = null;
  if ($('#topicSheet').hidden && $('#voiceSheet').hidden) { $('#sheetBackdrop').hidden = true; lockBody(false); }
  if (!silent && /^#\/?(?:video|doctor)\//.test(location.hash)) history.pushState(null, '', state.view === 'home' ? '#/' : `#/${state.view}`);
  state.lastFocus?.focus?.();
}

/* ---------------- Patient voice wizard ---------------- */
function openVoice(preset) {
  const stage = ['urgent_inpatient', 'inpatient'].includes(preset) ? preset : '';
  if (STATIC) { location.hash = '#/voice'; return; }
  state.lastFocus = document.activeElement;
  state.voice = { step: stage ? 2 : 1, stage, category: '', room: room.get(), details: '', rating: 0, name: '', contact: '', consent: false, file: null, rec: null, stream: null, chunks: [], error: '', sending: false, result: null };
  $('#sheetBackdrop').hidden = false; $('#voiceSheet').hidden = false; lockBody(true);
  renderVoice(); $('#closeVoice').focus();
}
function closeVoice() {
  if ($('#voiceSheet').hidden) return;
  stopRec(true);
  $('#voiceSheet').hidden = true; if ($('#topicSheet').hidden && $('#videoSheet').hidden) { $('#sheetBackdrop').hidden = true; lockBody(false); }
  state.voice = null; state.lastFocus?.focus?.();
}
function renderVoice() {
  const v = state.voice; const body = $('#voiceBody'); if (!v) return;
  $$('#wizardProgress i').forEach((i, j) => i.classList.toggle('on', v.result ? true : j < v.step));
  if (v.result) {
    body.innerHTML = `<div class="success"><div class="tick">${icon.check}</div><h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('okTitle'))}</h2><p class="w-sub">${esc(v.stage === 'urgent_inpatient' ? T('okUrgent') : T('okBody'))}</p>
      <div class="refbox"><span id="refText">${esc(v.result)}</span><button type="button" id="copyRef">${esc(T('copy'))}</button></div><p style="margin-top:14px">${esc(T('thanks'))}</p>
      <div class="w-nav" style="justify-content:center"><a class="btn btn-light" href="#/voice?ref=${encodeURIComponent(v.result)}" id="goTrack">${esc(T('trackIt'))}</a><button class="btn btn-navy" type="button" id="newMsg" style="flex:0 1 auto">${esc(T('another'))}</button></div></div>`;
    $('#copyRef').onclick = async () => { try { await navigator.clipboard.writeText(v.result); toast(T('copied')); } catch { /* ignore */ } };
    $('#newMsg').onclick = () => openVoice(); $('#goTrack').onclick = () => closeVoice();
    $('#voiceTitle').focus({ preventScroll: true });
    return;
  }
  const stages = T('stages'); const cats = T('cats');
  const nav = (last) => `${v.error ? `<div class="form-error" role="alert">${esc(v.error)}</div>` : ''}<div class="w-nav">${v.step > 1 ? `<button class="btn btn-light" type="button" data-w="back">${esc(T('back'))}</button>` : ''}<button class="btn btn-navy" type="button" data-w="${last ? 'send' : 'next'}" ${v.sending ? 'disabled' : ''}>${esc(last ? (v.sending ? T('sending') : T('send')) : T('cont'))}</button></div>`;
  let html = '';
  if (v.step === 1) html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w1'))}</h2><p class="w-sub">${esc(T('w1s'))}</p><div class="options">${Object.entries(stages).map(([k, [a, b, ic]]) => `<button type="button" class="opt${v.stage === k ? ' sel' : ''}" data-stage="${k}" aria-pressed="${v.stage === k}"><span class="oi" aria-hidden="true">${ic}</span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></button>`).join('')}</div><p class="safety-note">${esc(T('safety'))}</p>${nav(false)}`;
  if (v.step === 2) html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w2'))}</h2><p class="w-sub">${esc(T('w2s'))}</p><div class="options two">${Object.entries(cats).filter(([k]) => v.stage !== 'urgent_inpatient' || !['compliment', 'suggestion'].includes(k)).map(([k, [a, ic]]) => `<button type="button" class="opt${v.category === k ? ' sel' : ''}" data-cat="${k}" aria-pressed="${v.category === k}"><span class="oi" aria-hidden="true">${ic}</span><b>${esc(a)}</b></button>`).join('')}</div>${nav(false)}`;
  if (v.step === 3) {
    const inpatient = v.stage === 'urgent_inpatient' || v.stage === 'inpatient';
    html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w3'))}</h2><p class="w-sub">${esc(T('w3s'))}</p>
      ${inpatient ? `<label class="field"><span>${esc(T('room'))}${v.stage === 'urgent_inpatient' ? ' *' : ''}</span><input id="vRoom" maxlength="30" inputmode="numeric" value="${esc(v.room)}" placeholder="${esc(T('roomPh'))}">${v.room && v.room === room.get() ? `<small>${esc(P('roomKnown'))}</small>` : ''}</label>` : ''}
      ${phraseChips(v.category)}
      <label class="field"><span>${esc(T('details'))} *</span><textarea id="vDetails" rows="5" maxlength="4000" placeholder="${esc(v.category === 'compliment' ? T('complimentPh') : T('detailsPh'))}">${esc(v.details)}</textarea><small>${esc(T('detailsHint'))}</small></label>
      <div class="field"><span id="rateLbl">${esc(T('rate'))}</span><div class="faces" role="group" aria-labelledby="rateLbl">${['😞', '🙁', '😐', '🙂', '😍'].map((f, j) => `<button type="button" data-rate="${j + 1}" class="${v.rating === j + 1 ? 'sel' : ''}" aria-pressed="${v.rating === j + 1}" aria-label="${esc(T('faces')[j])}">${f}<small>${esc(T('faces')[j])}</small></button>`).join('')}</div></div>
      <div class="attach"><b style="color:var(--ink)">${icon.clip} ${esc(T('attach'))}</b><div class="attach-row"><label class="btn btn-light">${esc(T('pick'))}<input id="vFile" type="file" accept="image/*,video/*,audio/*"></label><button type="button" class="btn btn-light${v.rec ? ' rec-on' : ''}" id="vRec">${icon.mic}${esc(v.rec ? T('recStop') : T('rec'))}</button></div><span class="fname" id="vFname" role="status">${esc(v.file ? v.file.name : (v.rec ? T('recOn') : T('noFile')))}</span></div>
      ${nav(false)}`;
  }
  if (v.step === 4) html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w4'))}</h2><p class="w-sub">${esc(T('w4s'))}</p>
      <label class="field"><span>${esc(T('name'))}</span><input id="vName" maxlength="120" autocomplete="name" value="${esc(v.name)}" placeholder="${esc(T('namePh'))}"></label>
      <label class="field"><span>${esc(T('phone'))}</span><input id="vPhone" maxlength="20" inputmode="tel" autocomplete="tel" dir="ltr" value="${esc(v.contact)}" placeholder="${esc(T('phonePh'))}" style="text-align:start"></label>
      <label class="consent"><input type="checkbox" id="vConsent" ${v.consent ? 'checked' : ''}><span>${esc(T('consent'))}</span></label>
      <details class="privacy-inline"><summary>${esc(PRIVACY[state.lang].title)}</summary>${PRIVACY[state.lang].items.map(([h, t]) => `<p><b>${esc(h)}:</b> ${esc(t)}</p>`).join('')}</details>
      <input class="sr-only" id="vHp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${nav(true)}`;
  const prev = body.contains(document.activeElement) ? document.activeElement : null;
  const prevKey = prev && (prev.id ? `#${prev.id}` : ['data-stage', 'data-cat', 'data-w'].map(a => prev.hasAttribute(a) ? `[${a}="${prev.getAttribute(a)}"]` : '').find(Boolean));
  const stepChanged = body.dataset.step !== String(v.step);
  body.innerHTML = html; body.dataset.step = String(v.step);
  body.onclick = voiceClick; body.oninput = voiceInput; body.onchange = voiceChange;
  if (stepChanged && prev !== null) $('#voiceTitle')?.focus({ preventScroll: true });
  else if (prevKey) $(`#voiceBody ${prevKey}`)?.focus({ preventScroll: true });
}
function voiceInput(e) { const v = state.voice; const id = e.target.id; if (id === 'vRoom') v.room = e.target.value; if (id === 'vDetails') v.details = e.target.value; if (id === 'vName') v.name = e.target.value; if (id === 'vPhone') v.contact = e.target.value; }
function voiceChange(e) {
  const v = state.voice;
  if (e.target.id === 'vConsent') v.consent = e.target.checked;
  if (e.target.id === 'vFile') { const f = e.target.files?.[0]; if (!f) return; const max = f.type.startsWith('image/') ? 10 * 1048576 : 40 * 1048576; if (f.size > max) { v.file = null; toast(T('tooBig')); } else { stopRec(true); v.file = f; } $('#vFname').textContent = v.file ? v.file.name : T('noFile'); }
}
function voiceClick(e) {
  const v = state.voice;
  const s = e.target.closest('[data-stage]'); if (s) { v.stage = s.dataset.stage; v.error = ''; renderVoice(); setTimeout(() => { if (state.voice !== v) return; v.step = 2; renderVoice(); }, 180); return; }
  const c = e.target.closest('[data-cat]'); if (c) { v.category = c.dataset.cat; v.error = ''; renderVoice(); setTimeout(() => { if (state.voice !== v) return; v.step = 3; renderVoice(); }, 180); return; }
  const ph = e.target.closest('[data-phrase]'); if (ph) { const box = $('#vDetails'); const cur = v.details.trim(); if (!cur.includes(ph.dataset.phrase)) v.details = cur ? `${cur}\n${ph.dataset.phrase}` : ph.dataset.phrase; box.value = v.details; ph.classList.add('solid'); return; }
  const r = e.target.closest('[data-rate]'); if (r) { v.rating = +r.dataset.rate; $$('[data-rate]').forEach(b => { const on = +b.dataset.rate === v.rating; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); }); return; }
  if (e.target.closest('#vRec')) { if (v.rec) stopRec(false); else startRec(); return; }
  const w = e.target.closest('[data-w]'); if (!w) return;
  if (w.dataset.w === 'back') { v.step -= 1; v.error = ''; renderVoice(); return; }
  if (w.dataset.w === 'next') {
    if (v.step === 1 && !v.stage) v.error = T('needStage');
    else if (v.step === 2 && !v.category) v.error = T('needCat');
    else if (v.step === 3 && v.stage === 'urgent_inpatient' && !v.room.trim()) v.error = T('needRoom');
    else if (v.step === 3 && v.details.trim().length < 10) v.error = T('needDetails');
    else { v.error = ''; if (v.step === 3) stopRec(false); v.step += 1; }
    renderVoice(); $('#voiceSheet').scrollTop = 0; return;
  }
  if (w.dataset.w === 'send') sendVoice();
}
async function startRec() {
  const v = state.voice;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { toast(T('recNA')); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (state.voice !== v || v.step !== 3) { stream.getTracks().forEach(tk => tk.stop()); return; }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(x => MediaRecorder.isTypeSupported(x));
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    v.stream = stream; v.rec = rec; v.chunks = []; v.file = null; v.discard = false;
    rec.ondataavailable = ev => { if (ev.data?.size) v.chunks.push(ev.data); };
    rec.onstop = () => {
      if (!v.discard && v.chunks.length) { const mt = rec.mimeType || 'audio/webm'; v.file = new File([new Blob(v.chunks, { type: mt })], `voice-note.${mt.includes('mp4') ? 'm4a' : 'webm'}`, { type: mt }); }
      v.stream?.getTracks().forEach(tk => tk.stop()); v.stream = null; v.rec = null;
      if (state.voice === v && v.step === 3) { renderVoice(); if (v.file) $('#vFname').textContent = T('recReady'); }
    };
    rec.start(400); renderVoice();
  } catch { toast(T('micDenied')); }
}
function stopRec(discard) { const v = state.voice; if (!v) return; v.discard = discard; if (v.rec?.state === 'recording') v.rec.stop(); else { v.stream?.getTracks().forEach(tk => tk.stop()); v.stream = null; v.rec = null; } }
async function sendVoice() {
  const v = state.voice; if (STATIC) return;
  if (!v.consent) { v.error = T('needConsent'); renderVoice(); return; }
  v.sending = true; v.error = ''; renderVoice();
  try {
    const fd = new FormData();
    fd.append('stage', v.stage); fd.append('category', v.category); fd.append('roomNumber', v.room.trim()); fd.append('details', v.details.trim());
    fd.append('patientName', v.name.trim()); fd.append('contact', v.contact.trim()); fd.append('consent', 'yes'); fd.append('rating', String(v.rating || '')); fd.append('website', $('#vHp')?.value || ''); fd.append('source', location.hostname);
    if (v.file) fd.append('attachment', v.file);
    const r = await fetch(`${API}/api/complaints`, { method: 'POST', body: fd });
    const res = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(res.error || '');
    v.result = res.reference || '—'; v.sending = false;
    renderVoice(); confetti(30); if (res.attachmentSaved === false) toast(state.lang === 'ar' ? 'وصلت رسالتك، لكن المرفق ما انحفظ' : 'Your message arrived, but the file was not saved');
  } catch (err) { v.sending = false; v.error = state.lang === 'ar' && /[\u0600-\u06FF]/.test(err?.message || '') ? err.message : T('sendErr'); renderVoice(); }
}
async function trackRef(raw) {
  const ref = String(raw || '').trim().toUpperCase(); const out = $('#trackOut'); if (STATIC || !ref || !out) return;
  out.innerHTML = '<div class="skeleton" style="min-height:120px;margin-top:16px"></div>';
  try {
    const r = await fetch(`${API}/api/complaints/track?ref=${encodeURIComponent(ref)}`, { cache: 'no-store' });
    if (r.status === 404) { out.innerHTML = `<div class="track-result"><b>${esc(T('trackNotFound'))}</b></div>`; return; }
    if (!r.ok) throw new Error();
    const d = await r.json(); const order = ['received', 'in_progress', 'resolved']; const cur = d.status === 'closed' ? 2 : order.indexOf(d.status);
    const sts = T('st');
    out.innerHTML = `<div class="track-result"><code dir="ltr" style="font-weight:800;color:var(--navy)">${esc(d.reference)}</code><div class="timeline">${order.map((k, j) => `<div class="tl ${j < cur ? 'on' : ''} ${j === cur ? 'cur' : ''} ${j <= cur && k === 'resolved' ? 'on' : ''}"><span class="dot">${j < cur || (j === cur && k === 'resolved') ? '✓' : j + 1}</span><div><b>${esc(sts[k])}</b>${j === cur ? `<small>${esc(T('lastUpdate'))}: ${esc(new Date(d.updatedAt.includes('T') ? d.updatedAt : d.updatedAt.replace(' ', 'T') + 'Z').toLocaleString(state.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }))}</small>` : ''}</div></div>`).join('')}</div>${d.publicReply ? `<div class="public-reply"><b>💬 ${esc(T('hospitalReply'))}</b><p>${esc(d.publicReply)}</p></div>` : ''}${d.askSolved ? `<div class="verdict" id="verdict"><b>${esc(P('solvedQ'))}</b><div><button type="button" class="btn btn-green" data-solved="1">👍 ${esc(P('yes'))}</button><button type="button" class="btn btn-light" data-solved="0">👎 ${esc(P('no'))}</button></div></div>` : ''}</div>`;
    out.querySelectorAll('[data-solved]').forEach(b => { b.onclick = () => sendVerdict(d.reference, b.dataset.solved === '1'); });
  } catch { out.innerHTML = `<div class="track-result"><b>${esc(T('trackErr'))}</b></div>`; }
}

/* ---------------- Language ---------------- */
function applyLang() {
  const ar = state.lang === 'ar';
  document.documentElement.lang = state.lang; document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.title = ar ? 'الحياة للرعاية الصحية | تثقيف المريض والأسرة' : 'Hayat Healthcare | Patient & Family Education';
  $('#langButton').textContent = ar ? 'EN' : 'ع'; $('#langButton').setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
  $$('[data-copy]').forEach(el => { const v = T(el.dataset.copy); if (typeof v === 'string') el.textContent = v; });
  const labels = { home: ['الرئيسية', 'Home'], mainNav: ['التنقل الرئيسي', 'Main navigation'], call997: ['اتصال بالإسعاف 997', 'Call ambulance 997'], quickNav: ['التنقل السريع', 'Quick navigation'], share: ['مشاركة', 'Share'], close: ['إغلاق', 'Close'], size: ['تكبير الخط', 'Text size'] };
  $$('[data-label]').forEach(el => { const l = labels[el.dataset.label]; if (l) el.setAttribute('aria-label', l[ar ? 0 : 1]); });
  renderAnnounce(); renderFooterHelp();
}
/** Redraws the open page when managed content arrives, without losing what the patient is typing. */
function refreshView() {
  if (state.view === 'days' || (state.view === 'voice' && $('#trackRef')?.value)) return;
  const el = document.activeElement; const keep = el?.matches?.('#heroQ,#libQ,#vidQ,#docQ') ? { id: el.id, value: el.value, caret: el.selectionStart } : null;
  const typed = $('#heroQ')?.value || ''; const y = window.scrollY;
  renderView(state.view, new URLSearchParams(location.hash.split('?')[1] || '')); window.scrollTo(0, y);
  if (typed && $('#heroQ')) $('#heroQ').value = typed;
  const box = keep && $(`#${keep.id}`);
  if (box) { box.value = keep.value; box.focus({ preventScroll: true }); if (keep.caret != null) box.setSelectionRange(keep.caret, keep.caret); }
}

/* ---------------- Init ---------------- */
async function init() {
  applyLang();
  $('#app').innerHTML = '<div class="wrap section"><div class="skeleton"></div></div>';
  $('#langButton').addEventListener('click', () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; store.set('hh-lang', state.lang); state.index.forEach(t => { t._s = searchKey(t); }); applyLang(); renderView(state.view, new URLSearchParams(location.hash.split('?')[1] || '')); if (state.topic) renderTopic(); if (state.voice) renderVoice(); if (state.video) openVideo(state.video.id, true); else if (/^#\/?doctor\//.test(location.hash) && !$('#videoSheet').hidden) openDoctor(decodeURIComponent(location.hash.split('/')[2] || '')); });
  $('#closeTopic').addEventListener('click', () => closeTopic());
  $('#saveTopic').addEventListener('click', toggleSave);
  $('#shareTopic').addEventListener('click', shareTopic);
  $('#textSize').addEventListener('click', nextSize);
  $('#closeVideo').addEventListener('click', () => closeVideo());
  $('#closeVoice').addEventListener('click', closeVoice);
  $('#sheetBackdrop').addEventListener('click', () => { if (!$('#voiceSheet').hidden) closeVoice(); else if (!$('#videoSheet').hidden) closeVideo(); else closeTopic(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#voiceSheet').hidden) closeVoice(); else if (!$('#videoSheet').hidden) closeVideo(); else if (!$('#topicSheet').hidden) closeTopic(); }
    if (state.topic && !$('#topicSheet').hidden && ['ArrowLeft', 'ArrowRight'].includes(e.key) && !e.target.closest('input,textarea')) { const fwd = (e.key === 'ArrowLeft') === (state.lang === 'ar'); goStory(fwd ? 1 : -1); }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('offline', () => toast(T('offline'))); window.addEventListener('online', () => toast(T('online')));

  const [cfg, idx, days, media] = await Promise.all([
    loadConfig(),
    getJSON(`content/index.json?v=${CONTENT_VERSION}`, { attempts: 3 }).then(d => { store.set('hh-index', d); return d; }).catch(() => store.get('hh-index', { topics: [] })),
    getJSON(`content/days.json?v=${CONTENT_VERSION}`).catch(() => []),
    getJSON(`content/media.json?v=${CONTENT_VERSION}`).catch(() => ({}))
  ]);
  applyConfig(cfg);
  state.base = (idx.topics || []).filter(t => GROUPS[t.group]);
  state.days = Array.isArray(days) ? days : (days.days || []);
  state.media = { doctors: {}, videos: {}, credits: {}, ...media };
  const cacheKey = `hh-managed:${BASE_KEY}`; let managed = store.get(cacheKey); const before = JSON.stringify(managed);
  applyManaged(managed);
  startVisit();
  route();
  try { managed = await loadManaged(); store.set(cacheKey, managed); }
  catch { managed ||= await getJSON(`content/managed.json?v=${CONTENT_VERSION}`, { attempts: 1 }).catch(() => null); }
  state.managedReady = true;
  if (JSON.stringify(managed) !== before) { applyManaged(managed); refreshView(); refreshBooking(); }
  if (state.pending) { state.pending = false; route(); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}
function searchKey(t) { return norm([L(t.title), t.title?.ar, t.title?.en, L(t.summary), ...(t.tags?.ar || []), ...(t.tags?.en || []), L(GROUPS[t.group])].join(' ')); }
document.addEventListener('DOMContentLoaded', init);
