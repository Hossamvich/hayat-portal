/* Hayat Healthcare — Patient & Family Education Hub · v13 */
'use strict';

const CONTENT_VERSION = '13.6';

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
  const privacy = $('#privacyNote'); if (privacy) privacy.hidden = !trackingOn();
}

/* ---------------- Copy ---------------- */
const copy = {
  ar: {
    skip: 'انتقل إلى المحتوى', navHome: 'الرئيسية', navLibrary: 'المكتبة الصحية', navVideos: 'الفيديوهات', navDoctors: 'الأطباء', navDays: 'يوم بيوم', navVoice: 'صوتك يهمنا',
    tabHome: 'الرئيسية', tabLibrary: 'المكتبة', tabVideos: 'فيديو', tabDays: 'يوم بيوم', tabVoice: 'صوتك',
    tagline: 'لحياة طيبة', footer: 'هذه المعلومات للتثقيف ولا تغني عن تقييم الطبيب أو تعليمات فريقك المعالج.', numAmbulance: 'الإسعاف — الهلال الأحمر', numMoh: 'مركز الاستشارات الصحية — وزارة الصحة', footerReview: 'المحتوى مُعدّ للمراجعة السريرية ويُحدَّث باستمرار.', privateMark: 'سرّي',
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
    voiceKicker: 'صوت المريض', voiceTitle: 'رأيك يوصل للمسؤول مباشرة', voiceBody: 'داخل المستشفى؟ بلّغنا فورًا مع رقم الغرفة. بعد الخروج؟ شاركنا تجربتك. وإذا عجبك شي، قل لنا نشكر الفريق.', voiceStart: 'أرسل رسالتك', voiceTrack: 'تابع رسالتك', vs1: 'ترسل', vs2: 'نراجعها بسرعة', vs3: 'نتابع وننهي',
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
    voiceTitleFull: 'صوتك يهمنا', voiceLead: 'شكوى، اقتراح أو شكر — رسالتك تصل للمسؤول مباشرة ونتابعها حتى تنتهي.', trackTitle: 'تابع حالة رسالتك', trackPh: 'اكتب الرقم المرجعي مثل HNH-261202-AB12CD', trackBtn: 'تحقق', trackNotFound: 'ما لقينا رسالة بهذا الرقم. تأكد منه وحاول مرة ثانية.', trackErr: 'تعذر التحقق الآن، حاول بعد شوي.',
    st: { received: 'استلمنا رسالتك', in_progress: 'قيد المتابعة', resolved: 'تم الحل', closed: 'مغلقة' }, lastUpdate: 'آخر تحديث',
    w1: 'وين أنت الحين؟', w1s: 'نختار لك المسار الأنسب.', w2: 'رسالتك عن وش؟', w2s: 'اختر أقرب تصنيف.', w3: 'احكِ لنا', w3s: 'التفاصيل تساعدنا نخدمك أسرع.', w4: 'كيف نتواصل معك؟', w4s: 'اختياري — نحترم خصوصيتك.',
    stages: {
      urgent_inpatient: ['أنا منوّم وأحتاج تدخل الآن', 'بلاغ عاجل يوصل للمشرف فورًا', '🚨'],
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
    name: 'الاسم (اختياري)', namePh: 'الاسم اللي تحب نناديك فيه', phone: 'رقم الجوال (اختياري)', phonePh: '05xxxxxxxx', consent: 'أوافق على استخدام البيانات والمرفق لمراجعة رسالتي والتواصل معي بخصوصها.',
    back: 'رجوع', cont: 'متابعة', send: 'إرسال آمن', sending: 'جارٍ الإرسال…', needStage: 'اختر وين أنت الحين.', needCat: 'اختر تصنيف الرسالة.', needRoom: 'اكتب رقم الغرفة للبلاغ العاجل.', needDetails: 'اكتب تفاصيل أكثر (10 أحرف على الأقل).', needConsent: 'لازم توافق على استخدام البيانات عشان نقدر نتابع.', sendErr: 'تعذر الإرسال الآن. تأكد من الاتصال وحاول مرة ثانية.',
    okTitle: 'وصلت رسالتك ✓', okBody: 'احتفظ بالرقم المرجعي عشان تتابع حالتها.', okUrgent: 'بلاغك العاجل وصل للمشرف الآن. إذا الوضع طبي طارئ اضغط زر النداء فورًا.', copy: 'نسخ', another: 'رسالة جديدة', trackIt: 'تابع الحالة', thanks: 'شكرًا لأنك ساعدتنا نتحسن 💙',
    safety: 'هذه الخدمة لملاحظات الخدمة والرعاية، وليست بديلًا عن طلب المساعدة الطبية. في الحالة الطبية الطارئة اضغط زر النداء أو اطلب التمريض فورًا.',
    offline: 'الاتصال ضعيف — نعرض لك النسخة المحفوظة', online: 'رجع الاتصال',
    footerPrivacy: 'نقيس الزيارات بشكل مجهول، بدون ما نعرف هويتك.', trialNote: 'نسخة تجريبية للمراجعة.', announceLabel: 'إعلان من المستشفى', dismiss: 'إخفاء الإعلان',
    callHospital: 'اتصل بالمستشفى', whatsapp: 'واتساب المستشفى', emailUs: 'راسلنا بالبريد', call937: 'اتصل على 937', hospitalReply: 'رد المستشفى', videoNA: 'الفيديو غير متاح الآن', openVideo: 'افتح الفيديو',
    soonTitle: 'الإرسال الإلكتروني يفتح قريبًا', soonBody: 'ما نقدر نستقبل الرسائل من هذي الصفحة حاليًا. صوتك يهمنا، وتقدر توصله الآن بهذي الطرق:', soonNurse: 'داخل المستشفى', soonNurseHint: 'كلّم التمريض أو اضغط زر النداء', soonRelations: 'علاقات المرضى', soonRelationsHint: 'اسأل الاستقبال عن مكتب علاقات المرضى', soonMoh: '937 — وزارة الصحة', soonMohHint: 'للشكاوى والاستشارات الصحية على مدار الساعة', soonTrack: 'متابعة الرسائل تفتح مع الإرسال الإلكتروني قريبًا. إذا سبق وكلّمتنا، اسأل علاقات المرضى عن طلبك أو اتصل على 937.', soonMore: 'كيف توصّل صوتك الآن؟',
    groups: {}
  },
  en: {
    skip: 'Skip to content', navHome: 'Home', navLibrary: 'Health library', navVideos: 'Videos', navDoctors: 'Doctors', navDays: 'Day by day', navVoice: 'Your voice',
    tabHome: 'Home', tabLibrary: 'Library', tabVideos: 'Videos', tabDays: 'Day by day', tabVoice: 'Voice',
    tagline: 'A Life Well Lived', footer: 'This information is educational and does not replace your doctor’s assessment or your care team’s instructions.', numAmbulance: 'Ambulance — Red Crescent', numMoh: 'MOH health advice line', footerReview: 'Content prepared for clinical review and updated regularly.', privateMark: 'Private',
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
      urgent_inpatient: ['I’m admitted and need help now', 'Urgent report goes to the supervisor', '🚨'],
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
    name: 'Name (optional)', namePh: 'What should we call you', phone: 'Mobile (optional)', phonePh: '05xxxxxxxx', consent: 'I agree to the use of these details and attachment to review my message and contact me about it.',
    back: 'Back', cont: 'Continue', send: 'Send securely', sending: 'Sending…', needStage: 'Choose where you are now.', needCat: 'Choose a category.', needRoom: 'Enter your room number for an urgent report.', needDetails: 'Add more details (at least 10 characters).', needConsent: 'Please agree so we can follow up.', sendErr: 'Could not send now. Check your connection and try again.',
    okTitle: 'Message received ✓', okBody: 'Keep the reference number to track it.', okUrgent: 'Your urgent report has reached the supervisor. For a medical emergency press the call button now.', copy: 'Copy', another: 'New message', trackIt: 'Track status', thanks: 'Thank you for helping us improve 💙',
    safety: 'This service is for care and service feedback and does not replace urgent medical help. In a medical emergency press the call button or call your nurse right away.',
    offline: 'Weak connection — showing the saved copy', online: 'Back online',
    footerPrivacy: 'Visits are counted anonymously, without identifying you.', trialNote: 'Trial version for review.', announceLabel: 'Hospital announcement', dismiss: 'Dismiss announcement',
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
function trackingOn() { return !STATIC && navigator.doNotTrack !== '1' && !navigator.webdriver && store.get('hh-nostat') !== true; }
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
function topicImg(t) { return t?.image || `assets/topics/${t?.id}.webp`; }
const safeUrl = u => { const x = String(u || '').trim(); return /^https:\/\//i.test(x) || /^(?:\/(?![\/\\])|assets\/|content\/)/.test(x) ? x : ''; };
// Managed content may point at the server ("/…" paths): those belong to the API host, not to this page.
function mediaUrl(u) { const x = safeUrl(u); return x.startsWith('/') ? (STATIC ? '' : API + x) : x; }
function keyUrl(key) { return STATIC || !key ? '' : `${API}/api/media/${String(key).split('/').map(encodeURIComponent).join('/')}`; }
function imgTag(src, alt = '', cls = '', extra = '') { return `<img ${cls ? `class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" ${/loading=/.test(extra) ? '' : 'loading="lazy" '}decoding="async" ${extra} onerror="this.onerror=null;this.src='assets/brand/placeholder.svg'">`; }
function initials(name) { const c = String(name || '').replace(/^(?:د\.?|دكتور|dr\.?)\s*/i, '').trim().split(/\s+/); return (c.length > 1 ? c[0][0] + c[c.length - 1][0] : (c[0] || '').slice(0, 2)).toUpperCase(); }
function doctorPhoto(d) { return keyUrl(d.photoKey) || state.media.doctors?.[d.id]?.portrait || mediaUrl(d.photoUrl); }
function videoPoster(v) {
  const uploaded = /^\/api\/media\//.test(v.posterUrl || '') ? mediaUrl(v.posterUrl) : '';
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
    return /^[\w-]{11}$/.test(id || '') ? { kind: 'youtube', id, src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&autoplay=1&hl=${state.lang}` } : { kind: 'none' };
  }
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const id = u.pathname.match(/\/d\/([\w-]+)/)?.[1] || u.searchParams.get('id') || '';
    return /^[\w-]{20,100}$/.test(id) ? { kind: 'drive', id, src: `https://drive.google.com/file/d/${id}/preview` } : { kind: 'none' };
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
    <div class="vcard-media">${p ? `<img src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<span class="initials" aria-hidden="true" style="${p ? 'display:none' : ''}">${esc(initials(d ? dName(d) : vTitle(v)))}</span><span class="play" aria-hidden="true">${icon.play}</span></div>
    <div class="vcard-body"><span>${esc(specOf(v))}</span><h3>${esc(vTitle(v))}</h3></div>
  </button>`;
}
function doctorCard(d) {
  const p = doctorPhoto(d); const n = dName(d); const hv = videosForDoctor(d).length;
  return `<button class="dcard reveal" type="button" data-doctor="${esc(d.id)}">
    <div class="portrait"><span aria-hidden="true">${esc(initials(dName(d)))}</span>${p ? `<img src="${esc(p)}" alt="${esc(n)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>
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
function viewHome() {
  const hour = new Date().getHours();
  const groups = Object.entries(GROUPS);
  const firstImg = g => { const t = state.index.find(x => x.group === g); return t ? topicImg(t) : ''; };
  const { main, extra } = spotlight();
  const featured = FEATURED.map(id => state.byId.get(id)).filter(Boolean);
  const journey = JOURNEY.map(id => state.byId.get(id)).filter(Boolean);
  const vids = state.managed.videos.slice(0, 10);
  const docs = state.managed.doctors.slice(0, 14);
  const side = featured.slice(0, 3);
  return `
  <section class="hero"><img class="hero-mark" src="assets/brand/favicon.svg" alt="" aria-hidden="true"><div class="wrap hero-grid">
    <div>
      <span class="hello">👋 ${esc(hour < 12 ? T('morning') : T('evening'))}</span>
      <h1>${T('heroTitle')}</h1>
      <p class="lead">${esc(T('heroLead'))}</p>
      <form class="hero-search" id="heroSearch" role="search">${icon.search}<input id="heroQ" type="search" placeholder="${esc(T('searchPh'))}" aria-label="${esc(T('search'))}" autocomplete="off"><button type="submit">${esc(T('search'))}</button></form>
      <div class="suggest">${T('suggest').map(s => `<button type="button" data-suggest="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div class="hero-stats"><span><b>${state.index.length}</b>${esc(T('topicsN')('').trim())}</span>${vids.length ? `<span><b>${state.managed.videos.length}</b>${esc(T('videosN')('').trim())}</span>` : ''}${docs.length ? `<span><b>${state.managed.doctors.length}</b>${esc(T('doctorsN')('').trim())}</span>` : ''}</div>
    </div>
    <div class="hero-side">${side.map(t => `<a class="mini" href="#/topic/${esc(t.id)}">${imgTag(topicImg(t), '')}<span><b>${esc(L(t.title))}</b><small>${esc(L(GROUPS[t.group]))}</small></span></a>`).join('')}</div>
  </div></section>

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
    ${res.length ? `<div class="grid" id="libGrid">${res.slice(0, state.lib.limit).map(topicCard).join('')}</div>${moreBtn(res.length - state.lib.limit)}` : `<div class="empty"><strong>${esc(T('noResults'))}</strong>${esc(T('noResultsHint'))}</div>`}`;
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
  const feat = list[0];
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('videosTitle'))}</h1><p>${esc(T('videosLead'))}</p></div></section>
  <section class="wrap page-tools">
    <label class="searchbar">${icon.search}<input id="vidQ" type="search" value="${esc(state.vid.q)}" placeholder="${esc(T('vSearch'))}" aria-label="${esc(T('vSearch'))}" autocomplete="off"></label>
    <div class="filters">${[['all', T('all')], ...specs.map(s => [s, L(SPECIALTIES[s])])].map(([id, l]) => `<button class="filter${state.vid.spec === id ? ' active' : ''}" type="button" data-spec="${esc(id)}">${esc(l)}</button>`).join('')}</div>
    ${feat ? `<button class="featured-video reveal" type="button" data-video="${esc(feat.id)}" style="margin-top:8px">${videoPoster(feat) ? `<img src="${esc(videoPoster(feat))}" alt="" referrerpolicy="no-referrer">` : '<div style="aspect-ratio:16/9"></div>'}<span class="play" aria-hidden="true">${icon.play}</span><div class="fv-in"><small>${esc(T('featured'))} • ${esc(specOf(feat))}</small><h3>${esc(vTitle(feat))}</h3></div></button>` : ''}
    <div class="result-line"><span>${esc(T('videosN')(list.length))}</span></div>
    ${list.length ? `<div class="grid">${list.slice(1).map(videoCard).join('')}</div>` : `<div class="empty"><strong>${esc(T('noResults'))}</strong></div>`}
  </section>`;
}

function viewDoctors() {
  const list = filteredDoctors();
  return `<section class="page-head"><div class="wrap"><h1>${esc(T('doctorsTitle'))}</h1><p>${esc(T('doctorsLead'))}</p></div></section>
  <section class="wrap page-tools"><label class="searchbar">${icon.search}<input id="docQ" type="search" value="${esc(state.doc.q)}" placeholder="${esc(T('dSearch'))}" aria-label="${esc(T('dSearch'))}" autocomplete="off"></label>
  <div class="result-line"><span>${esc(T('doctorsN')(list.length))}</span></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">${list.map(doctorCard).join('')}</div></section>`;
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
  </section>`;
}

/* ---------------- Router ---------------- */
function parseHash() {
  const h = location.hash || '#/';
  const legacy = h.match(/^#topic=([^&]+)/); if (legacy) return { view: state.view || 'home', topic: decodeURIComponent(legacy[1]), params: new URLSearchParams() };
  const [path, qs] = h.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');
  if (parts[0] === 'topic' && parts[1]) return { view: null, topic: decodeURIComponent(parts[1]), params };
  if (parts[0] === 'video' && parts[1]) return { view: null, video: decodeURIComponent(parts[1]), params };
  return { view: ['library', 'videos', 'doctors', 'days', 'voice'].includes(parts[0]) ? parts[0] : 'home', params };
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
  }
}
function renderView(view, params) {
  state.view = view; rendered = true;
  const html = { home: viewHome, library: viewLibrary, videos: viewVideos, doctors: viewDoctors, days: viewDays, voice: viewVoice }[view](params);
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
    const db = e.target.closest('[data-doctor]'); if (db) { const d = state.managed.doctors.find(x => String(x.id) === db.dataset.doctor); track('doctor', db.dataset.doctor); const v = d && videosForDoctor(d)[0]; if (v) location.hash = `#/video/${v.id}`; else toast(d ? `${dName(d)} — ${dSpec(d)}` : ''); return; }
    if (e.target.closest('[data-open-voice]')) { openVoice(); return; }
    const sg = e.target.closest('[data-suggest]'); if (sg) { location.hash = `#/library?q=${encodeURIComponent(sg.dataset.suggest)}&g=all`; return; }
    const gb = e.target.closest('[data-group]'); if (gb) { state.lib.group = gb.dataset.group; state.lib.savedOnly = false; state.lib.limit = LIB_PAGE; history.replaceState(null, '', `#/library?g=${gb.dataset.group}`); rerenderLibraryGrid(); return; }
    if (e.target.closest('#savedOnly')) { state.lib.savedOnly = !state.lib.savedOnly; state.lib.limit = LIB_PAGE; rerenderLibraryGrid(); return; }
    if (e.target.closest('#libMore')) { appendMore(); return; }
    if (e.target.closest('#libClear')) { state.lib.q = ''; const q = $('#libQ'); if (q) { q.value = ''; q.focus(); } refreshResults(); return; }
    const sp = e.target.closest('[data-spec]'); if (sp) { state.vid.spec = sp.dataset.spec; renderView('videos'); return; }
    const dd = e.target.closest('[data-day]'); if (dd) { const v = dd.dataset.day; state.daysSel = state.daysSel === v ? null : v; const y = window.scrollY; renderView('days'); window.scrollTo(0, y); return; }
  };
  if (view === 'home') {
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
  document.body.classList.toggle('locked', on);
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
  const credit = t.image === state.base.find(x => x.id === t.id)?.image ? state.media.credits?.[t.id] : null;
  const related = state.index.filter(x => x.group === t.group && x.id !== t.id).slice(0, 4);
  const specs = specialtiesForTopic(t); const vids = state.managed.videos.filter(v => v.topicId === t.id).concat(state.managed.videos.filter(v => v.topicId !== t.id && specs.includes(v.topicId))).slice(0, 4);
  let n = 0; const num = () => `<span class="num">${++n}</span>`;
  $('#topicBody').innerHTML = `
    <header class="t-hero">${imgTag(topicImg(t), L(t.title), '', 'loading="eager"')}<div class="t-hero-in"><span class="badge" style="background:${esc(g.color)}cc">${esc(g.icon)} ${esc(L(g))}</span><h1 id="topicTitle">${esc(L(t.title))}</h1><p>${esc(L(t.summary))}</p>
      <div class="t-meta"><span>${icon.clock}${esc(T('minutes')(t.minutes || 3))}</span><span>📖 ${esc(T('stories')((t.stories || []).length))}</span></div></div></header>
    <div class="listen-bar"><button type="button" id="listenBtn">${icon.speaker}<span>${esc(T('listen'))}</span></button><small>${esc(T('listenHint'))}</small></div>
    <section class="t-section"><h2>${num()}${esc(T('secStory'))}</h2><div id="storyWrap">${storyHTML()}</div></section>
    ${(t.myths || []).length ? `<section class="t-section"><h2>${num()}${esc(T('secMyth'))}</h2><div class="myths">${t.myths.map((m, j) => `<button class="flip" type="button" data-flip="${j}" aria-pressed="false"><div class="flip-in"><div class="flip-face flip-front"><span class="tag">🤔 ${esc(T('myth'))}</span><p>${esc(L(m.myth))}</p><small>${esc(T('mythTap'))}</small></div><div class="flip-face flip-back"><span class="tag">✅ ${esc(T('fact'))}</span><p>${esc(L(m.fact))}</p></div></div></button>`).join('')}</div></section>` : ''}
    ${(t.quiz || []).length ? `<section class="t-section"><h2>${num()}${esc(T('secQuiz'))}</h2><div id="quizWrap">${quizHTML()}</div></section>` : ''}
    ${checks.length ? `<section class="t-section"><h2>${num()}${esc(T('secCheck'))}</h2><div class="progress-line"><i id="checkBar" style="width:${Math.round(checked.size / checks.length * 100)}%"></i></div><p class="muted" id="checkTxt" style="margin-bottom:8px">${esc(T('checkDone')(checked.size, checks.length))}</p><div class="checklist">${checks.map((c, j) => `<label class="check"><input type="checkbox" data-check="${j}" ${checked.has(j) ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div></section>` : ''}
    ${LA(t.redFlags).length ? `<section class="t-section"><div class="redflags"><h3>🚨 ${esc(T('secRed'))}</h3><ul>${LA(t.redFlags).map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="call-row"><a href="tel:997"><b>997</b><span>${esc(T('sos997'))}</span></a><a class="moh" href="tel:937"><b>937</b><span>${esc(T('sos937'))}</span></a>${helpLinks().filter(h => !h.href.startsWith('mailto:')).map(h => helpAnchor(h, 'moh')).join('')}</div><p class="inpatient-note">🔔 ${esc(T('inpatient'))}</p></div></section>` : ''}
    ${vids.length ? `<section class="t-section"><h2>${num()}${esc(T('secVideos'))}</h2><div class="rail">${vids.map(videoCard).join('')}</div></section>` : ''}
    ${related.length ? `<section class="t-section"><h2>${num()}${esc(T('secRelated'))}</h2><div class="rail">${related.map(topicCard).join('')}</div></section>` : ''}
    ${(t.sources || []).length ? `<section class="t-section"><h2>${num()}${esc(T('secSources'))}</h2><div class="sources">${t.sources.map(s => `<a href="${esc(safeUrl(s.url) || '#')}" target="_blank" rel="noopener noreferrer">${icon.link}${esc(s.name)}</a>`).join('')}</div>${credit ? `<p class="credit">${esc(T('imgCredit'))} ${esc(credit.creator || '')}${credit.license ? ` — ${esc(credit.license)}` : ''}${credit.landing ? ` · <a href="${esc(safeUrl(credit.landing) || '#')}" target="_blank" rel="noopener noreferrer">${esc(credit.source || 'source')}</a>` : ''}</p>` : ''}</section>` : ''}
    <div class="done-card"><h3>🎉 ${esc(T('doneTitle'))}</h3><p>${esc(T('doneBody'))}</p><div class="chips"><button class="chip" type="button" id="doneSave">${state.saved.has(t.id) ? `★ ${esc(T('savedIt'))}` : `☆ ${esc(T('saveIt'))}`}</button><button class="chip" type="button" id="doneShare">↗ ${esc(T('shareIt'))}</button></div></div>`;
  $$('#topicBody .reveal').forEach(e => e.classList.add('in'));
  wireTopic();
}
function goStory(d) {
  const s = state.topic.stories || [];
  if (d > 0 && state.story >= s.length - 1) { const q = $('#quizWrap') || $('.myths'); (q || $('.done-card'))?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  state.dir = d; state.story = Math.max(0, Math.min(s.length - 1, state.story + d));
  const hadFocus = $('#storyWrap').contains(document.activeElement) ? document.activeElement.dataset.story : null;
  $('#storyWrap').innerHTML = storyHTML();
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
      else if (state.quiz.i >= state.topic.quiz.length - 1) { state.quiz.done = true; track('quiz', state.topic.id); if (state.quiz.score === state.topic.quiz.length) confetti(); }
      else { state.quiz.i += 1; state.quiz.answered = false; state.quiz.picked = null; }
      $('#quizWrap').innerHTML = quizHTML(); ($('#quizWrap [data-opt]') || $('#quizWrap [data-quiz]'))?.focus({ preventScroll: true }); return;
    }
    const tb = e.target.closest('[data-topic]'); if (tb) { location.hash = `#/topic/${tb.dataset.topic}`; return; }
    const vb = e.target.closest('[data-video]'); if (vb) { location.hash = `#/video/${vb.dataset.video}`; return; }
    if (e.target.closest('#doneSave')) { toggleSave(); return; }
    if (e.target.closest('#doneShare')) { shareTopic(); return; }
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
function playerHTML(v) {
  const p = videoSource(v); const title = esc(vTitle(v));
  if (p.kind === 'drive' || p.kind === 'youtube') return `<iframe src="${esc(p.src)}" title="${title}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  if (p.kind === 'file') return `<video controls autoplay playsinline poster="${esc(videoPoster(v))}"><source src="${esc(p.src)}"></video>`;
  return `<div class="player-na"><p>${esc(T('videoNA'))}</p>${p.kind === 'link' ? `<a class="btn btn-primary" href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${esc(T('openVideo'))}</a>` : ''}</div>`;
}
function openVideo(id, again = false) {
  const v = state.managed.videos.find(x => String(x.id) === String(id)); if (!v) { if (!state.managedReady) state.pending = true; else { toast(T('noResults')); history.replaceState(null, '', '#/videos'); route(); } return; }
  if (!again) { state.lastFocus = document.activeElement; track('video', v.id); }
  state.video = v; const d = doctorForVideo(v);
  const topics = topicsForSpecialty(v.topicId).slice(0, 5);
  const nextList = state.managed.videos.filter(x => x.id !== v.id && (x.topicId === v.topicId)).concat(state.managed.videos.filter(x => x.id !== v.id && x.topicId !== v.topicId)).slice(0, 5);
  $('#videoBody').innerHTML = `<div class="player">${playerHTML(v)}</div>
    <div class="video-info"><span class="sp">${esc(specOf(v))}</span><h2 id="videoTitle">${esc(vTitle(v))}</h2>
      ${d ? `<div class="doc-mini">${doctorPhoto(d) ? `<img src="${esc(doctorPhoto(d))}" alt="" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">` : ''}<div><small>${esc(T('aboutDoctor'))}</small><b>${esc(dName(d))}</b><small>${esc(dSpec(d))}</small>${highlightChips(d, 6)}</div></div>` : ''}
      ${topics.length ? `<div><small style="color:rgba(255,255,255,.7)">${esc(T('relatedTopics'))}</small><div class="chips" style="margin-top:6px">${topics.map(t => `<button class="chip" type="button" data-topic="${esc(t.id)}">${esc(t.icon || '')} ${esc(L(t.title))}</button>`).join('')}</div></div>` : ''}
      ${nextList.length ? `<div><small style="color:rgba(255,255,255,.7)">${esc(T('upNext'))}</small><div class="up-next" style="margin-top:6px">${nextList.map(x => `<button type="button" data-video="${esc(x.id)}">${videoPoster(x) ? `<img src="${esc(videoPoster(x))}" alt="" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">` : '<img alt="">'}<span><b>${esc(vTitle(x))}</b><br><small style="color:#9BE3FF">${esc(specOf(x))}</small></span></button>`).join('')}</div></div>` : ''}
    </div>`;
  $('#sheetBackdrop').hidden = false; $('#videoSheet').hidden = false; lockBody(true); $('#videoSheet').scrollTop = 0; $('#closeVideo').focus();
  $('#videoBody').onclick = e => { const tb = e.target.closest('[data-topic]'); if (tb) { closeVideo(true); location.hash = `#/topic/${tb.dataset.topic}`; return; } const vb = e.target.closest('[data-video]'); if (vb) { location.hash = `#/video/${vb.dataset.video}`; } };
}
function closeVideo(silent) {
  if ($('#videoSheet').hidden) return;
  $('#videoSheet').hidden = true; $('#videoBody').innerHTML = ''; state.video = null;
  if ($('#topicSheet').hidden && $('#voiceSheet').hidden) { $('#sheetBackdrop').hidden = true; lockBody(false); }
  if (!silent && /^#\/?video\//.test(location.hash)) history.pushState(null, '', state.view === 'home' ? '#/' : `#/${state.view}`);
  state.lastFocus?.focus?.();
}

/* ---------------- Patient voice wizard ---------------- */
function openVoice() {
  if (STATIC) { location.hash = '#/voice'; return; }
  state.lastFocus = document.activeElement;
  state.voice = { step: 1, stage: '', category: '', room: '', details: '', rating: 0, name: '', contact: '', consent: false, file: null, rec: null, stream: null, chunks: [], error: '', sending: false, result: null };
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
    $('#newMsg').onclick = openVoice; $('#goTrack').onclick = () => closeVoice();
    $('#voiceTitle').focus({ preventScroll: true });
    return;
  }
  const stages = T('stages'); const cats = T('cats');
  const nav = (last) => `${v.error ? `<div class="form-error" role="alert">${esc(v.error)}</div>` : ''}<div class="w-nav">${v.step > 1 ? `<button class="btn btn-light" type="button" data-w="back">${esc(T('back'))}</button>` : ''}<button class="btn btn-navy" type="button" data-w="${last ? 'send' : 'next'}" ${v.sending ? 'disabled' : ''}>${esc(last ? (v.sending ? T('sending') : T('send')) : T('cont'))}</button></div>`;
  let html = '';
  if (v.step === 1) html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w1'))}</h2><p class="w-sub">${esc(T('w1s'))}</p><div class="options">${Object.entries(stages).map(([k, [a, b, ic]]) => `<button type="button" class="opt${v.stage === k ? ' sel' : ''}" data-stage="${k}" aria-pressed="${v.stage === k}"><span class="oi" aria-hidden="true">${ic}</span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></button>`).join('')}</div><p class="safety-note">${esc(T('safety'))}</p>${nav(false)}`;
  if (v.step === 2) html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w2'))}</h2><p class="w-sub">${esc(T('w2s'))}</p><div class="options two">${Object.entries(cats).map(([k, [a, ic]]) => `<button type="button" class="opt${v.category === k ? ' sel' : ''}" data-cat="${k}" aria-pressed="${v.category === k}"><span class="oi" aria-hidden="true">${ic}</span><b>${esc(a)}</b></button>`).join('')}</div>${nav(false)}`;
  if (v.step === 3) {
    const inpatient = v.stage === 'urgent_inpatient' || v.stage === 'inpatient';
    html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w3'))}</h2><p class="w-sub">${esc(T('w3s'))}</p>
      ${inpatient ? `<label class="field"><span>${esc(T('room'))}${v.stage === 'urgent_inpatient' ? ' *' : ''}</span><input id="vRoom" maxlength="30" inputmode="numeric" value="${esc(v.room)}" placeholder="${esc(T('roomPh'))}"></label>` : ''}
      <label class="field"><span>${esc(T('details'))} *</span><textarea id="vDetails" rows="5" maxlength="4000" placeholder="${esc(v.category === 'compliment' ? T('complimentPh') : T('detailsPh'))}">${esc(v.details)}</textarea><small>${esc(T('detailsHint'))}</small></label>
      <div class="field"><span id="rateLbl">${esc(T('rate'))}</span><div class="faces" role="group" aria-labelledby="rateLbl">${['😞', '🙁', '😐', '🙂', '😍'].map((f, j) => `<button type="button" data-rate="${j + 1}" class="${v.rating === j + 1 ? 'sel' : ''}" aria-pressed="${v.rating === j + 1}" aria-label="${esc(T('faces')[j])}">${f}<small>${esc(T('faces')[j])}</small></button>`).join('')}</div></div>
      <div class="attach"><b style="color:var(--ink)">${icon.clip} ${esc(T('attach'))}</b><div class="attach-row"><label class="btn btn-light">${esc(T('pick'))}<input id="vFile" type="file" accept="image/*,video/*,audio/*"></label><button type="button" class="btn btn-light${v.rec ? ' rec-on' : ''}" id="vRec">${icon.mic}${esc(v.rec ? T('recStop') : T('rec'))}</button></div><span class="fname" id="vFname" role="status">${esc(v.file ? v.file.name : (v.rec ? T('recOn') : T('noFile')))}</span></div>
      ${nav(false)}`;
  }
  if (v.step === 4) html = `<h2 class="w-title" id="voiceTitle" tabindex="-1">${esc(T('w4'))}</h2><p class="w-sub">${esc(T('w4s'))}</p>
      <label class="field"><span>${esc(T('name'))}</span><input id="vName" maxlength="120" autocomplete="name" value="${esc(v.name)}" placeholder="${esc(T('namePh'))}"></label>
      <label class="field"><span>${esc(T('phone'))}</span><input id="vPhone" maxlength="20" inputmode="tel" autocomplete="tel" dir="ltr" value="${esc(v.contact)}" placeholder="${esc(T('phonePh'))}" style="text-align:start"></label>
      <label class="consent"><input type="checkbox" id="vConsent" ${v.consent ? 'checked' : ''}><span>${esc(T('consent'))}</span></label>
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
    out.innerHTML = `<div class="track-result"><code dir="ltr" style="font-weight:800;color:var(--navy)">${esc(d.reference)}</code><div class="timeline">${order.map((k, j) => `<div class="tl ${j < cur ? 'on' : ''} ${j === cur ? 'cur' : ''} ${j <= cur && k === 'resolved' ? 'on' : ''}"><span class="dot">${j < cur || (j === cur && k === 'resolved') ? '✓' : j + 1}</span><div><b>${esc(sts[k])}</b>${j === cur ? `<small>${esc(T('lastUpdate'))}: ${esc(new Date(d.updatedAt.includes('T') ? d.updatedAt : d.updatedAt.replace(' ', 'T') + 'Z').toLocaleString(state.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }))}</small>` : ''}</div></div>`).join('')}</div>${d.publicReply ? `<div class="public-reply"><b>💬 ${esc(T('hospitalReply'))}</b><p>${esc(d.publicReply)}</p></div>` : ''}</div>`;
  } catch { out.innerHTML = `<div class="track-result"><b>${esc(T('trackErr'))}</b></div>`; }
}

/* ---------------- Language ---------------- */
function applyLang() {
  const ar = state.lang === 'ar';
  document.documentElement.lang = state.lang; document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.title = ar ? 'الحياة للرعاية الصحية | تثقيف المريض والأسرة' : 'Hayat Healthcare | Patient & Family Education';
  $('#langButton').textContent = ar ? 'EN' : 'ع'; $('#langButton').setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
  $$('[data-copy]').forEach(el => { const v = T(el.dataset.copy); if (typeof v === 'string') el.textContent = v; });
  const labels = { home: ['الرئيسية', 'Home'], mainNav: ['التنقل الرئيسي', 'Main navigation'], call997: ['اتصال بالإسعاف 997', 'Call ambulance 997'], quickNav: ['التنقل السريع', 'Quick navigation'], share: ['مشاركة', 'Share'], close: ['إغلاق', 'Close'] };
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
  $('#langButton').addEventListener('click', () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; store.set('hh-lang', state.lang); state.index.forEach(t => { t._s = searchKey(t); }); applyLang(); renderView(state.view, new URLSearchParams(location.hash.split('?')[1] || '')); if (state.topic) renderTopic(); if (state.voice) renderVoice(); if (state.video) openVideo(state.video.id, true); });
  $('#closeTopic').addEventListener('click', () => closeTopic());
  $('#saveTopic').addEventListener('click', toggleSave);
  $('#shareTopic').addEventListener('click', shareTopic);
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
  if (JSON.stringify(managed) !== before) { applyManaged(managed); refreshView(); }
  if (state.pending) { state.pending = false; route(); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}
function searchKey(t) { return norm([L(t.title), t.title?.ar, t.title?.en, L(t.summary), ...(t.tags?.ar || []), ...(t.tags?.en || []), L(GROUPS[t.group])].join(' ')); }
document.addEventListener('DOMContentLoaded', init);
