/* اختيار لغة السيرة قبل الدخول وحفظها ضمن بيانات السيرة دون تغيير بنية Firebase. */
(() => {
  const KEY = 'cvStudioPreferredLanguage';
  const choice = document.getElementById('cvLanguageChoice');
  if (!choice) return;
  const saved = localStorage.getItem(KEY);
  if (saved === 'ar' || saved === 'en') choice.value = saved;
  const apply = value => {
    localStorage.setItem(KEY, value);
    const isEnglish = value === 'en';
    const root = document.documentElement;
    root.lang = value; root.dir = isEnglish ? 'ltr' : 'rtl';
    const toggle = document.getElementById('langBtn');
    if (toggle) {
      const currentlyEnglish = root.lang === 'en';
      // app.js starts in Arabic; only click when the visible toggle indicates Arabic is active.
      if (isEnglish && toggle.textContent.trim() === 'English') toggle.click();
      if (!isEnglish && toggle.textContent.trim() === 'العربية') toggle.click();
    }
  };
  choice.addEventListener('change', () => apply(choice.value));
  apply(choice.value);
  if (window.firebase?.firestore) {
    const proto = firebase.firestore.DocumentReference.prototype;
    if (!proto.__cvLanguagePatched) {
      const originalSet = proto.set;
      proto.set = function (value, options) {
        if (value && value.data && typeof value.data === 'object') {
          const next = { ...value, data: { ...value.data, cvLanguage: localStorage.getItem(KEY) || choice.value || 'ar' } };
          return originalSet.call(this, next, options);
        }
        return originalSet.call(this, value, options);
      };
      proto.__cvLanguagePatched = true;
    }
  }
})();
