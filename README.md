# CV Studio — Firebase Authentication + Cloud Firestore فقط

منصة مستقلة لإنشاء السير الذاتية الاحترافية ومشاركتها. **مصدر البيانات الوحيد هو Cloud Firestore**، وتسجيل الحسابات عبر Firebase Authentication.

لا يستخدم المشروع:
- Supabase أو PostgreSQL أو SQL.
- Firebase Storage أو أي خدمة تخزين ملفات.
- أي قاعدة بيانات أو Backend خارجي.

## إعداد المشروع

1. افتح مشروع Firebase: `aleesshoping-p`.
2. من **Authentication → Sign-in method** فعّل **Email/Password**.
3. من **Firestore Database** أنشئ قاعدة البيانات إذا لم تكن موجودة.
4. افتح **Firestore Database → Rules** وانشر محتوى الملف `firestore.rules`.
5. ارفع جميع ملفات هذا المجلد إلى جذر مستودع GitHub.
6. فعّل GitHub Pages من **Settings → Pages → Deploy from a branch → main → /(root)**.

لا تحتاج إلى `npm install` أو Firebase Storage أو ملف SQL؛ الموقع يحمل Firebase SDK مباشرة من CDN.

## الصور والمرفقات

تُضغط الصور داخل المتصفح وتحفظ كبيانات صورة داخل مستند السيرة في Firestore. لا يتم رفع الصور إلى Firebase Storage. حجم مستند Firestore الأقصى 1 MiB؛ يوقف الموقع الحفظ عند تجاوز 850KB، لذلك أرفق صوراً قليلة وصغيرة فقط. لا ترفع وثائق حساسة؛ السيرة المنشورة ومرفقاتها يمكن عرضها عبر رابطها العام.

## إعداد Firebase

ملف `config.js` مضبوط مسبقاً على مشروع Firebase الذي زودت به. هذه إعدادات Web App العامة وليست مفتاح Admin. لا تضع Service Account أو مفاتيح إدارية في ملفات الموقع.

## قواعد الأمان

استخدم قواعد `firestore.rules` المرفقة، ولا تستبدلها بقاعدة `allow read, write: if true`؛ القاعدة المفتوحة تسمح لأي شخص بقراءة بيانات المستخدمين وتعديلها وحذفها. القواعد المرفقة تسمح للمالك بإدارة سيرته، وتسمح للزوار بقراءة السير المنشورة فقط.

## اختبار سريع

- إنشاء حساب بالبريد وكلمة المرور.
- تسجيل الدخول.
- حفظ السيرة الذاتية.
- فتح رابط السيرة في نافذة خاصة.
- عرض صورة شهادة من النافذة المنبثقة.
- استخدام زر الطباعة / حفظ PDF.

ملاحظة: هذه الحزمة معدّة للنشر على GitHub Pages، لكن تفعيل Authentication وإنشاء Firestore ونشر القواعد في Firebase Console خطوات لازمة من مالك المشروع؛ لا يمكن تنفيذها من ملف ZIP.
