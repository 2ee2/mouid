(function () {
"use strict";
var H = 6.626e-34;
var C = 3.0e8;
var E_Q = 1.6e-19;
var M_E = 9.11e-31;
var EPS0 = 8.85e-12;
function getRootPrefix() {
var m = document.querySelector('link[rel="manifest"]');
if (m) return (m.getAttribute("href") || "").replace("manifest.webmanifest", "");
return "";
}
function esc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function toEnDigits(str) {
var s = String(str || "");
var ar = "٠١٢٣٤٥٦٧٨٩";
for (var i = 0; i < 10; i++) s = s.split(ar[i]).join(String(i));
return s.replace(/،/g, ",");
}
function normAr(str) {
var s = toEnDigits(str).toLowerCase();
s = s
.replace(/[\u064B-\u065F\u0670\u0640]/g, "")
.replace(/[أإآ]/g, "ا")
.replace(/ة/g, "ه")
.replace(/ى/g, "ي")
.replace(/ؤ/g, "ء")
.replace(/ئ/g, "ء")
.replace(/[^\u0621-\u064Aa-z0-9.\s+\-*/=^]/g, " ")
.replace(/\s+/g, " ")
.trim();
return s;
}
function stemToken(w) {
var t = w;
var prefixes = ["وال", "بال", "كال", "فال", "لل", "ال"];
for (var i = 0; i < prefixes.length; i++) {
if (t.length > prefixes[i].length + 2 && t.indexOf(prefixes[i]) === 0) {
t = t.slice(prefixes[i].length);
break;
}
}
if (t.length > 4 && (t.slice(-2) === "ات" || t.slice(-2) === "ون" || t.slice(-2) === "ين" || t.slice(-2) === "ان" || t.slice(-2) === "يه")) {
t = t.slice(0, -2);
} else if (t.length > 4 && (t.slice(-1) === "ه" || t.slice(-1) === "ي")) {
t = t.slice(0, -1);
}
return t;
}
var SYNONYMS = {
"شنو": "ما",
"شني": "ما",
"شلون": "كيف",
"ليش": "علل لماذا",
"مكثف": "متسعه",
"دايود": "ثناءي بلوري",
"ملف": "محث لفات",
"فصل اول": "الفصل 1 المتسعات",
"الفصل الاول": "الفصل 1 المتسعات",
"فصل ثاني": "الفصل 2 الحث الكهرومغناطيسي",
"الفصل الثاني": "الفصل 2 الحث الكهرومغناطيسي",
"فصل ثالث": "الفصل 3 التيار المتناوب",
"الفصل الثالث": "الفصل 3 التيار المتناوب",
"فصل رابع": "الفصل 4 الموجات الكهرومغناطيسيه",
"الفصل الرابع": "الفصل 4 الموجات الكهرومغناطيسيه",
"فصل خامس": "الفصل 5 البصريات الفيزياءيه",
"الفصل الخامس": "الفصل 5 البصريات الفيزياءيه",
"فصل سادس": "الفصل 6 الفيزياء الحديثه النسبيه",
"الفصل السادس": "الفصل 6 الفيزياء الحديثه النسبيه",
"فصل سابع": "الفصل 7 الكترونيات الحاله الصلبه",
"الفصل السابع": "الفصل 7 الكترونيات الحاله الصلبه",
"فصل ثامن": "الفصل 8 الاطياف الذريه والليزر",
"الفصل الثامن": "الفصل 8 الاطياف الذريه والليزر",
"فصل تاسع": "الفصل 9 الفيزياء النوويه",
"الفصل التاسع": "الفصل 9 الفيزياء النوويه"
};
function expandQuery(q) {
var n = normAr(q);
Object.keys(SYNONYMS).forEach(function (k) {
var kn = normAr(k);
if (n.indexOf(kn) !== -1) n += " " + normAr(SYNONYMS[k]);
});
return n;
}
var KB = [
{ ch: 1, tag: "ملخص الفصل 1", keys: ["الفصل 1", "المتسعات", "قوانين المتسعات", "ملخص الفصل الاول"], title: "ملخص وقوانين الفصل الأول: المتسعات", body: "• السعة الكهربائية: C = Q / ΔV (بوحدة الفاراد F).\n• العوامل المؤثرة في سعة الصفيحتين: C = (k · ε₀ · A) / d (طردياً مع المساحة A وثابت العزل k، وعكسياً مع البعد d).\n• بوجود عازل: C_k = k · C.\n  - إذا كانت مفصولة: الشحنة Q ثابتة، ΔV_k = ΔV / k، المجال E_k = E / k، الطاقة PE_k = PE / k.\n  - إذا كانت متصلة بالمصدر: فرق الجهد ΔV ثابت، Q_k = k · Q، المجال E ثابت (بثبوت d)، الطاقة PE_k = k · PE.\n• الطاقة المختزنة: PE = ½ Q·ΔV = ½ C·(ΔV)² = ½ Q²/C (بالجول J بعد تحويل µF إلى 10⁻⁶ F).\n• التوازي: C_eq = C₁ + C₂ ، ΔV متساوٍ، Q_T = Q₁ + Q₂.\n• التوالي: 1/C_eq = 1/C₁ + 1/C₂ ، Q متساوية، ΔV_T = ΔV₁ + ΔV₂.", link: "chapters/ch01.html" },
{ ch: 1, tag: "تعريف وزاري", keys: ["تعريف المتسعه", "ما المقصود بالمتسعه", "لماذا لا يستعمل الموصل المنفرد"], title: "المتسعة ولماذا لا يُستعمل الموصل الكروي المنفرد لتخزين الشحنات", body: "• المتسعة: جهاز يُستعمل لخزن الشحنات الكهربائية والطاقة الكهربائية، يتكون من زوج أو أكثر من الصفائح الموصلة يفصل بينها عازل.\n• علل: نادراً ما يُستعمل الموصل الكروي المنفرد المعزول في خزن الشحنات؟ لأنه يخزن كمية محددة من الشحنة، والاستمرار بإضافة الشحنات يزيد جهده الكهربائي فيزداد فرق الجهد بينه وبين الهواء مما يؤدي إلى حصول تفريغ كهربائي عبر الهواء.", link: "chapters/ch01.html" },
{ ch: 1, tag: "مقارنة وزارية", keys: ["العوازل القطبيه", "غير القطبيه", "قوه العزل", "ثابت العزل"], title: "العوازل القطبية مقابل غير القطبية وقوة العزل الكهربائي", body: "• العوازل القطبية (مثل الماء النقي): تمتلك جزيئاتها عزوماً ثنائية القطب دائمية، التباعد بين مركزي شحنتيها ثابت، تصطف بموازاة المجال فتولّد مجالاً يعاكس المؤثر.\n• العوازل غير القطبية (مثل الزجاج والبولي إثيلين): لا تمتلك عزوماً دائمية، التباعد غير ثابت، تكتسب عزوماً مؤقتة بالحث الكهربائي.\n• ثابت العزل (k): النسبة بين سعة المتسعة بوجود العازل إلى سعتها بوجود الفراغ (C_k / C)، مجرد من الوحدات.\n• قوة العزل الكهربائي: أقصى مقدار لمجال كهربائي يمكن أن تتحمله المادة العازلة قبل حصول الانهيار الكهربائي لها وتقاس بـ (V/m).", link: "chapters/ch01.html" },
{ ch: 1, tag: "علل وزاري", keys: ["نقصان المجال الكهرباءي", "اقصي فرق جهد", "تحديد مقدار اقصي فرق جهد"], title: "تعاليل الفصل الأول الوزارية المهمة", body: "1) علل يقل المجال الكهربائي بين صفيحتي متسعة مشحونة ومفصولة عند إدخال عازل؟ لتولد مجال كهربائي داخل العازل (E_d) يعاكس بالاتجاه المجال الأصلي (E) فيقل المجال المحصل بنسبة ثابت العزل (E_k = E / k).\n2) علل يحدد مقدار أقصى فرق جهد كهربائي يمكن أن تعمل عنده المتسعة؟ لمنع حصول الانهيار الكهربائي المبكر للعازل بين صفيحتيها نتيجة عبور شرارة كهربائية فتتفرغ المتسعة وتتلف.", link: "chapters/ch01.html" },
{ ch: 1, tag: "نشاط وتطبيقات", keys: ["شحن المتسعه", "تفريغ المتسعه", "فلاش الكاميرا", "لاقطه الصوت", "ناظم ضربات القلب"], title: "دائرة شحن وتفريغ المتسعة (RC) وتطبيقات المتسعات", body: "• عند شحن المتسعة: يبدأ تيار الشحن بأعظم مقدار لحظة إغلاق المفتاح (I₀ = V_bat / R) لأن ΔV_c = 0، ثم يتلاشى للصفر عند اكتمال الشحن (ΔV_c = V_bat).\n• عند تفريغ المتسعة: يبدأ تيار التفريغ بأعظم مقدار (I = ΔV_c / R) ثم يهبط للصفر بسرعة عندما يتساوى جهد الصفيحتين.\n• التطبيقات العملية للمتسعة:\n1) منظومة المصباح الومضي (فلاش الكاميرا).\n2) المتسعة الموضوعة في اللاقطة الصوتية (تحويل الذبذبات الميكانيكية إلى كهربائية).\n3) المتسعة في جهاز تحفيز وتنظيم حركة عضلات القلب (تفرغ طاقة بين 10 J و 360 J).\n4) المتسعة المتغيرة في لوحة مفاتيح الحاسوب.", link: "labs/ch01-capacitor.html" },
{ ch: 2, tag: "ملخص الفصل 2", keys: ["الفصل 2", "الحث الكهرومغناطيسي", "قوانين الفصل الثاني", "قوه لورنتز"], title: "ملخص وقوانين الفصل الثاني: الحث الكهرومغناطيسي", body: "• قوة لورنتز: F_L = F_E + F_B = qE + qvB sinθ (تُستثمر في أنبوبة الأشعة الكاثودية).\n• القوة الدافعة الحركية في ساق: ε_mot = v · B · L · sinθ ، التيار I = ε_mot / R ، القوة الساحبة F_pull = I · L · B ، القدرة المتبددة P = I² · R.\n• الفيض المغناطيسي: Φ_B = B · A · cosθ (انتبه: θ بين متجه المساحة العمودي على الملف ومتجه B).\n• قانون فاراداي: ε_ind = -N · (ΔΦ_B / Δt).\n• الحث الذاتي: N · Φ_B = L · I ، و ε_ind = -L · (ΔI / Δt).\n• الطاقة المغناطيسية: PE = ½ L · I² (تُختزن بوجود التيار المنساب في المحث وليس شرطاً عند التيار الأعظم فقط).\n• الحث المتبادل (ترابط تام): M = √(L₁ · L₂) ، و ε_ind2 = -M · (ΔI₁ / Δt).", link: "chapters/ch02.html" },
{ ch: 2, tag: "علل ونشاط وزاري", keys: ["مصباح النيون", "يتوهج مصباح النيون", "لحظه فتح المفتاح", "الحث الذاتي"], title: "نشاط وتعليل مصباح النيون (80V) في دائرة الحث الذاتي", body: "• علل: لا يتوهج مصباح النيون المربوط على التوازي مع ملف لحظة إغلاق المفتاح (مع بطارية 9V)، بينما يتوهج بضوء ساطع لبرهة قصيرة لحظة فتح المفتاح؟\n- لحظة الإغلاق: يكون نمو التيار بطيئاً بسبب تولد قوة دافعة محتثة عكسية تعرقل النمو، فلا تصل الفولتية على الملف إلى 80V اللازمة لتوهج النيون.\n- لحظة الفتح: يكون تلاشي التيار سريعاً جداً (Δt صغير جداً) بسبب ظهور فجوة هوائية كبيرة المقاومة بين جزأي المفتاح، فيتولد تغير كبير في الفيض وقوة دافعة محتثة طردية كبيرة جداً تكفي لتوهج النيون.", link: "chapters/ch02.html" },
{ ch: 2, tag: "قانون لنز والتيارات الدوامة", keys: ["قانون لنز", "حفظ الطاقه", "التيارات الدوامه", "كاشفات المعادن", "الطباخ الحثي"], title: "قانون لنز والتيارات الدوامة وتطبيقاتها", body: "• قانون لنز: التيار المحتث في دائرة مقفلة يمتلك اتجاهاً بحيث أن مجاله المغناطيسي المحتث يعاكس بتأثيره التغير بالفيض المغناطيسي الذي ولّده. ويُعد تطبيقاً لقانون حفظ الطاقة لأن تحريك المغناطيس يتطلب إنجاز شغل ميكانيكي يتحول إلى طاقة كهربائية.\n• التيارات الدوامة: تيارات محتثة تتخذ مسارات دائرية مقفلة متمركزة في الصفائح المعدنية المواجهة لفيض متغير. نقلل مضارها الحرارية بصنع القلب من صفائح حديد مطاوع معزولة ومكبوسة، ونستثمرها في: مكابح بعض القطارات الحديثة، كاشفات المعادن في المطارات، والطباخ الحثي.", link: "labs/ch02-induction.html" },
{ ch: 3, tag: "ملخص الفصل 3", keys: ["الفصل 3", "التيار المتناوب", "قوانين الفصل الثالث", "الممانعه", "الراده"], title: "ملخص وقوانين الفصل الثالث: دوائر التيار المتناوب", body: "• المقدار المؤثر: I_eff = I_max / √2 = 0.707 I_max ، V_eff = 0.707 V_max.\n• الرادة الحثية: X_L = ωL = 2πfL (تتقدم الفولتية على التيار بـ 90°).\n• الرادة السعوية: X_C = 1/(ωC) = 1/(2πfC) (يتقدم التيار على الفولتية بـ 90°).\n• ربط التوالي R-L-C: التيار ثابت، Z = √(R² + (X_L - X_C)²) ، tanφ = (X_L - X_C)/R ، Pf = cosφ = R/Z.\n• ربط التوازي R-L-C: الفولتية ثابتة (V_R=V_L=V_C=V_T)، I_T = √(I_R² + (I_C - I_L)²) ، tanφ = (I_C - I_L)/I_R ، Pf = cosφ = I_R/I_T ، Z = V_T/I_T.\n• القدرة الحقيقية والظاهرية: P_real = I_R² · R (بالواط W)، P_app = I_T · V_T (بـ V·A)، Pf = P_real / P_app.", link: "chapters/ch03.html" },
{ ch: 3, tag: "الرنين والتوازي", keys: ["الرنين", "مميزات الرنين", "تردد رنيني", "عامل النوعيه", "توازي rlc", "ربط التوازي"], title: "الرنين الكهربائي وعامل النوعية وقوانين ربط التوازي", body: "• شروط ومميزات دائرة الرنين المتوالية:\n1) التردد يساوي التردد الرنيني: f_r = 1 / (2π√(LC)).\n2) X_L = X_C و V_L = V_C.\n3) الممانعة بأقل مقدار Z = R والتيار بأعظم مقدار I = V_T / R.\n4) زاوية فرق الطور φ = 0° وعامل القدرة Pf = 1 و P_real = P_app.\n• عامل النوعية: Qf = ω_r / Δω = (1/R) · √(L/C) (يزداد بنقصان المقاومة R فيصبح المنحني حاداً وعالي الانتقائية).\n• في ربط التوازي R-L-C: إذا كان I_C > I_L فللدائرة خواص سعوية وزاوية فرق الطور موجبة، وإذا كان I_L > I_C فخواص حثية وزاوية فرق الطور سالبة.", link: "labs/ch03-ac.html" },
{ ch: 3, tag: "علل وزاري", keys: ["منحني القدره", "الراده الحثيه لا تعد مقاومه", "نقل الطاقه بالتيار المتناوب"], title: "تعاليل القدرة والرادات في التيار المتناوب", body: "• علل: لا تُعد الرادة الحثية (أو السعوية) مقاومة أومية ولا تخضع لقانون جول الحراري؟ لأنها لا تستهلك قدرة حقيقية (القدرة المتوسطة لدورة كاملة = صفر)، إذ تُختزن الطاقة في ربع دورة مغناطيسياً (أو كهربائياً) وتُعاد للمصدر في الربع الذي يليه.\n• علل: يُفضّل استعمال التيار المتناوب في دوائر نقل الطاقة الكهربائية؟ لسهولة رفع وخفض الفولتية باستعمال المحولات الكهربائية، فيُنقل بفولتية عالية وتيار واطئ لتقليل خسائر القدرة الحرارية (I²R) في الأسلاك.", link: "chapters/ch03.html" },
{ ch: 4, tag: "ملخص الفصل 4", keys: ["الفصل 4", "الموجات الكهرومغناطيسيه", "ماكسويل", "تيار الازاحه", "الهواءي", "التضمين", "التحسس الناءي"], title: "ملخص وقوانين الفصل الرابع: الموجات الكهرومغناطيسية", body: "• حقائق ماكسويل: المجال الكهربائي المتغير يولد مجالاً مغناطيسياً متغيراً عمودياً عليه ومتفقاً معه في الطور والعكس صحيح.\n• تيار الإزاحة (I_d): يرافق المجال الكهربائي المتغير في الفضاء ويتناسب طردياً مع المعدل الزمني لتغير المجال الكهربائي (ΔE/Δt)، بينما تيار التوصيل ينتقل خلال الموصلات فقط.\n• قوانين الهوائي والتوليف: f = 1 / (2π√(LC)) ، λ = c / f ، طول هوائي نصف موجة L = λ / 2 ، طول الهوائي المؤرض L = λ / 4.\n• انتشار الموجات الراديوية:\n  - الأرضية (أقل من 2 MHz): مدى قصير بسبب تحدب الأرض.\n  - السماوية (2–30 MHz): تنعكس عن الأيونوسفير (مداها ليلاً أكبر من النهار لاختفاء طبقة D الماصة ليلاً).\n  - الفضائية (أكبر من 30 MHz): تخترق الأيونوسفير وتُستثمر في الأقمار الصناعية والهواتف.\n• التحسس النائي (الاستشعار عن بُعد): تحسس نشط (كالرادار) وتحسس غير نشط (يعتمد على إشعاع الهدف أو الشمس).", link: "chapters/ch04.html" },
{ ch: 5, tag: "ملخص الفصل 5", keys: ["الفصل 5", "البصريات الفيزياءيه", "التداخل", "شقي يونك", "فاصلة الهدب", "محزز الحيود", "بروستر", "الاستقطاب", "الاستطاره"], title: "ملخص وقوانين الفصل الخامس: البصريات الفيزيائية", body: "• شرط التداخل البناء: Δℓ = m·λ (فرق الطور φ = 0, 2π, 4π...).\n• شرط التداخل الإتلافي: Δℓ = (m + ½)·λ (فرق الطور φ = π, 3π, 5π...).\n• تجربة شقي يونك: فاصلة الهدب Δy = (λ · L) / d ، بُعد المضيء y_m = m·λL/d ، بُعد المظلم y_m = (m + ½)·λL/d.\n• الأغشية الرقيقة: يعتمد التداخل على سمك الغشاء (طول المسار البصري 2nt) وانقلاب الطور (π rad أي λ/2) للشعاع المنعكس عن السطح الأمامي.\n• محزز الحيود: ثابت المحزز d = W / N ، شرط المضيء d · sinθ = m · λ.\n• قانون زاوية بروستر: tan θ_p = n (تصحيح علمي: زاوية بروستر θ_p تُعبّر بالدرجات ° أو الراديان rad، وعندها الشعاع المنعكس مستقطب خطياً كلياً والزاوية بين المنعكس والمنكسر 90°). كما أن sin θ_c = 1 / n.\n• الاستطارة: شدة الضوء المستطار I ∝ 1 / λ⁴ (لذلك تبدو السماء زرقاء نهاراً والشمس حمراء عند الغروب).", link: "chapters/ch05.html" },
{ ch: 5, tag: "تعاليل البصريات", keys: ["الموجات المتشاكهه", "التداخل المستديم", "ضوء ابيض في يونك", "تحت الماء يونك"], title: "الموجات المتشاكهة وأسئلة تجربة شقي يونك الوزارية", body: "• الموجات المتشاكهة: الموجات المتساوية في التردد والمتساوية (أو المتقاربة) في السعة وفرق الطور بينها ثابت.\n• ماذا يحصل عند استعمال ضوء أبيض في شقي يونك؟ يظهر الهدب المركزي بلون أبيض، وعلى جانبيه أطياف مستمرة للضوء الأبيض تتدرج في كل طيف من البنفسجي (الأقرب للمركزي لقصر طوله الموجي) إلى الأحمر.\n• ماذا يحصل لو أُجريت تجربة يونك تحت سطح الماء؟ يقل الطول الموجي للضوء في الماء حسب λ_n = λ / n، وبما أن Δy ∝ λ فإن الفواصل بين أهداب التداخل تقل.", link: "labs/ch05-optics.html" },
{ ch: 6, tag: "ملخص الفصل 6", keys: ["الفصل 6", "الفيزياء الحديثه", "الجسم الاسود", "ازاحه فين", "الظاهره الكهروضوءيه", "دي برولي", "هايزنبرغ", "النسبيه"], title: "ملخص وقوانين الفصل السادس: الفيزياء الحديثة والنسبية", body: "• إشعاع الجسم الأسود: قانون ستيفان-بولتزمان I = σ · T⁴ ، وقانون إزاحة فين λ_m · T = 2.898 × 10⁻³ m·K ، وطاقة الفوتون لبلانك E = h·f = h·c / λ.\n• المعادلة الكهروضوئية لآينشتاين: KE_max = h·f - W = h(f - f₀) = ½ m v_max² = e · V_s.\n  - حيث دالة الشغل W = h·f₀ = h·c / λ₀. إذا كان f < f₀ (أو λ > λ₀) لا يحدث انبعاث كهروضوئي مهما كانت الشدة.\n• طول موجة دي برولي: λ = h / (m · v) — بشرط السرعات غير النسبية (v ≪ c).\n• مبدأ اللادقة لهايزنبرغ: Δx · Δp ≥ h / (4π) (أقل لادقة ممكنة عندما نضع علامة المساواة).\n• النسبية الخاصة لآينشتاين: معامل لورنتز γ = 1 / √(1 - v²/c²) ، تمدد الزمن t = γ · t₀ ، تقلص الطول L = L₀ / γ ، تكافؤ الكتلة والطاقة E = m · c².", link: "chapters/ch06.html" },
{ ch: 6, tag: "مقارنة وتعليل", keys: ["النظريه الكلاسيكيه", "فشل الكلاسيكيه", "تيار الاشباع", "جهد القطع", "عكس قطبيه"], title: "الظاهرة الكهروضوئية: تيار الإشباع وجهد القطع وفشل الفيزياء الكلاسيكية", body: "• زيادة شدة الضوء الساقط (بتردد مؤثر ثابت): تضاعف تيار الإشباع فقط ولا تؤثر في KE_max أو جهد القطع V_s.\n• زيادة تردد الضوء المؤثر: تزيد KE_max وجهد القطع V_s خطياً (ميل الخط المستقيم لعلاقة KE_max مع التردد يمثل ثابت بلانك h).\n• علل: عادة يفضّل استعمال خلية كهروضوئية نافذتها من الكوارتز بدلاً من الزجاج؟ لأن نافذة الكوارتز تمرر الأشعة فوق البنفسجية إضافة للضوء المرئي، فنحصل على مدى أوسع من الترددات المؤثرة.", link: "labs/ch06-modern.html" },
{ ch: 7, tag: "ملخص الفصل 7", keys: ["الفصل 7", "الكترونيات الحاله الصلبه", "حزم الطاقه", "شبه الموصل", "نوع n", "نوع p", "الثناءي البلوري", "الترانزستور"], title: "ملخص وقوانين الفصل السابع: إلكترونيات الحالة الصلبة", body: "• حزم الطاقة:\n  - الموصلات: تتداخل حزمة التكافؤ مع حزمة التوصيل (تنعدم ثغرة الطاقة المحظورة)، وتقل قابليتها للتوصيل بارتفاع الحرارة لازدياد المعدل الزمني لاهتزاز الذرات.\n  - العوازل: ثغرة الطاقة كبيرة نسبياً (~5 eV فأكثر).\n  - أشباه الموصلات النقية (Si=1.1eV, Ge=0.72eV عند 300K): عند 0K تسلك سلوك العازل النقي، وتزداد إيصاليتها بارتفاع الحرارة أو التطعيم.\n• التطعيم: شائبة خماسية (كالأنتيمون Sb) تعطي نوع N (الأغلبية إلكترونات والأقلية فجوات وأيونات مانحة موجبة)، وشائبة ثلاثية (كالبورون B) تعطي نوع P (الأغلبية فجوات وأيونات قابلة سالبة). وفي الحالتين صافي شحنة البلورة = صفر (متعادلة)!\n• الثنائي البلوري pn: حاجز الجهد 0.7V للسيليكون و0.3V للجرمانيوم. بالأمامي تضيق منطقة الاستنزاف ويمر تيار كبير، وبالعكسي تتسع ويكاد ينعدم التيار.\n• قوانين الترانزستور: I_E = I_C + I_B ، ربح التيار α = I_C/I_E (القاعدة المشتركة، أقل من 1 بقليل)، و β = I_C/I_B (الباعث المشترك، كبير جداً)، ربح الفولتية A_v = (I_C · R_out)/(I_B · R_in) ، ربح القدرة G = β · A_v. (فرق الطور بين الإشارة الخارجة والداخلة 180° في الباعث المشترك و0° في القاعدة المشتركة).", link: "chapters/ch07.html" },
{ ch: 8, tag: "ملخص الفصل 8", keys: ["الفصل 8", "الاطياف الذريه", "نموذج بور", "سلسله بالمر", "ليمان", "باشن", "الاشعه السينيه", "كومبتن", "الليزر", "التوزيع المعكوس"], title: "ملخص وقوانين الفصل الثامن: الأطياف الذرية والليزر", body: "• نموذج بور: الزخم الزاوي المكمّم L_n = n · h / (2π) ، وطاقة الفوتون المنبعث h·f = E_i - E_f.\n• سلاسل طيف ذرة الهيدروجين:\n  - ليمان (إلى n=1): فوق بنفسجية.\n  - بالمر (إلى n=2): تقع في المنطقة المرئية وتمتد بعض خطوطها حتى المنطقة فوق البنفسجية.\n  - باشن (n=3)، براكيت (n=4)، فوند (n=5): تحت حمراء.\n• الأشعة السينية: الطيف المستمر ينتج عن تباطؤ الإلكترونات المعجلة وأقصر طول موجي فيه λ_min = h·c / (e·V) (أعظم تردد f_max = e·V / h)، أما الطيف الخطي المميز فيعتمد على نوع مادة الهدف.\n• تأثير كومبتن: λ' - λ = [h / (m_e · c)] · (1 - cosθ) حيث h/(m_e·c) = 2.43 × 10⁻¹² m (إثبات للسلوك الدقائقي للأشعة).\n• خصائص شعاع الليزر: أحادي الطول الموجي (النقاوة الطيفية)، التشاكه، الاتجاهية، والسطوع العالي.\n• أسس عمل الليزر: الامتصاص المحتث، الانبعاث التلقائي، والانبعاث المحفز؛ ويتطلب وسطاً فعالاً وتقنية ضخ لتحقيق التوزيع المعكوس (بوجود مستوى شبه مستقر بنظام 3 أو 4 مستويات) ومرناناً بصرياً.", link: "chapters/ch08.html" },
{ ch: 9, tag: "ملخص الفصل 9", keys: ["الفصل 9", "الفيزياء النوويه", "نصف قطر النواه", "شحنه النواه", "طاقه الربط النوويه", "نقص الكتله", "انحلال الفا", "بيتا", "كاما", "الانشطار", "الاندماج"], title: "ملخص وقوانين الفصل التاسع: الفيزياء النووية", body: "• العدد الكتلي A = Z + N ، شحنة النواة q = +Z · e.\n• نصف قطر النواة: R = r₀ · A^(1/3) حيث r₀ = 1.2 × 10⁻¹⁵ m = 1.2 fm.\n• حجم النواة: V = (4/3) π R³ = (4/3) π r₀³ · A (يتناسب طردياً مع العدد الكتلي A، بينما كثافة النواة ثابتة تقريباً لجميع النوى ≈ 2.3 × 10¹⁷ kg/m³).\n• نقص الكتلة وطاقة الربط النووية: Δm = Z·m_H + N·m_n - M ، وطاقة الربط E_b = Δm · c² (بوحدة MeV نضرب Δm بوحدة u في 931.5 MeV/u)، ومعدل طاقة الربط للنيوكليون = E_b / A (أعلاها لنوى العناصر المتوسطة كالحديد ⁵⁶Fe ≈ 8.8 MeV).\n• القوة النووية: الأقوى في الطبيعة، تجاذبية قصيرة المدى، ولا تعتمد على الشحنة.\n• الانحلال الإشعاعي: ألفا (ينقص Z بمقدار 2 وA بمقدار 4)، بيتا السالبة (يزداد Z بمقدار 1 ويبقى A ثابتاً مع انبعاث مضاد نيوترينو)، بيتا الموجبة (ينقص Z بمقدار 1 مع نيوترينو)، وكاما (فوتونات عالية الطاقة دون تغير Z أو A).", link: "chapters/ch09.html" },
{ ch: 0, tag: "ثوابت وزارية", keys: ["الثوابت", "تحويل الوحدات", "مايكرو", "نانو", "بيكو", "ثابت بلانك", "سرعه الضوء", "شحنه الالكترون"], title: "الثوابت الفيزيائية الوزارية وجدول تحويل الوحدات", body: "• الثوابت الوزارية (تُعطى أسفل ورقة الأسئلة):\n  - ثابت بلانك h = 6.63 × 10⁻³⁴ J·s\n  - سرعة الضوء في الفراغ c = 3 × 10⁸ m/s\n  - شحنة الإلكترون e = 1.6 × 10⁻¹⁹ C ، وكتلته m_e = 9.11 × 10⁻³¹ kg\n  - سماحية الفراغ ε₀ = 8.85 × 10⁻¹² C²/(N·m²)\n  - ثابت نصف القطر النووي r₀ = 1.2 × 10⁻¹⁵ m ، و 1 u = 931.5 MeV/c²\n• أهم التحويلات الوزارية:\n  - السنتيمتر cm = 10⁻² m ، المساحة cm² = 10⁻⁴ m² ، المليمتر mm = 10⁻³ m ، mm² = 10⁻⁶ m²\n  - الملي m = 10⁻³ ، المايكرو µ = 10⁻⁶ ، النانو n = 10⁻⁹ ، البيكو p = 10⁻¹² ، الفيمتو fm = 10⁻¹⁵\n  - الطاقة: 1 eV = 1.6 × 10⁻¹⁹ J (للتحويل من eV إلى J نضرب في 1.6×10⁻¹⁹، وبالعكس نقسم عليها).", link: "library.html" },
{ ch: 0, tag: "خطة الـ 100", keys: ["كيف احصل علي 100", "شلون اجيب 100", "خطه دراسه الفيزياء", "تراكمات", "نصيحه"], title: "خطة الحصول على الـ 100 في فيزياء السادس العلمي", body: "1) افهم النشاط والقانون عملياً أولاً من محاضرات الفصل والمعمل التفاعلي 3D.\n2) ثبّت وحدات القياس والتحويلات (cm² و µF و nm و eV) قبل التعويض في أي مسألة.\n3) حل وزاريات كل موضوع مباشرة بعد إنهائه من الفترة (2013 - 2026).\n4) امتحن نفسك أسبوعياً في قسم «اختبر نفسك» لتشخيص أي نقطة ضعف فوراً، واستخدم «معالج التراكمات» لتقسيم أي محاضرات متأخرة.", link: "platform.html#backlog" }
];
function fmtNum(v) {
if (!isFinite(v)) return "—";
if (v === 0) return "0";
var abs = Math.abs(v);
if (abs >= 0.001 && abs < 1e5) {
return Number(v.toPrecision(4)).toString();
}
return v.toExponential(3).replace("e+", " × 10^").replace("e", " × 10^");
}
function extractNumbersWithContext(rawQuery) {
var q = toEnDigits(rawQuery);
var rawMatches = [];
var re = /([0-9]+(?:\.[0-9]+)?)\s*(?:\*\s*10\^?\s*([+-]?[0-9]+)|×\s*10\^?\s*([+-]?[0-9]+)|e([+-]?[0-9]+))?\s*([a-zA-ZµΩ°²³/%_\u0621-\u064A]*)/g;
var m;
while ((m = re.exec(q)) !== null) {
var val = parseFloat(m[1]);
var exp = m[2] || m[3] || m[4];
if (exp !== undefined && exp !== "") val *= Math.pow(10, parseInt(exp, 10));
var unitRaw = (m[5] || "").trim();
if (/^(و|او|ثم|احسب|جد|فان|عند|خلال|بين)/.test(normAr(unitRaw)) && !/^(ويبر|واط)/.test(normAr(unitRaw))) {
unitRaw = "";
}
var numEnd = m.index + m[0].length - ((m[5] || "").length - unitRaw.length);
rawMatches.push({
val: val,
unit: unitRaw,
index: m.index,
end: numEnd
});
}
return rawMatches.map(function (item, idx) {
var prevEnd = idx > 0 ? rawMatches[idx - 1].end : 0;
var nextStart = idx + 1 < rawMatches.length ? rawMatches[idx + 1].index : q.length;
var beforeStr = normAr(q.slice(prevEnd, item.index));
var afterSlice = q.slice(item.end, Math.min(nextStart, item.end + 16)).split(/[،,]/)[0];
var afterFirstWord = normAr(afterSlice).split(" ")[0] || "";
var unitPlus = normAr(item.unit + " " + (/^(فولت|امبير|اوم|فاراد|مايكرو|ملي|نانو|بيكو|كولوم|هنري|تسلا|ويبر|ثانيه|لفه|متر|سنتيمتر|ملم|هرتز|جول|واط)$/.test(afterFirstWord) ? afterFirstWord : ""));
return {
val: item.val,
unit: item.unit,
before: beforeStr,
after: unitPlus,
ctx: (beforeStr + " " + unitPlus).trim()
};
});
}
function scaleByPrefix(val, unit, afterCtx) {
var u = (unit + " " + afterCtx).toLowerCase();
if (/بيكو|pf|pc|pm\b/.test(u)) return val * 1e-12;
if (/نانو|nf|nc|nm\b/.test(u)) return val * 1e-9;
if (/مايكرو|ميكرو|µ|uf|uc|uh/.test(u)) return val * 1e-6;
if (/ملي|مللي|mf|mh|ma|mm\b|mwb|mj/.test(u) && !/مليون/.test(u)) return val * 1e-3;
if (/سنتيمتر مربع|سم2|cm2|cm²/.test(u)) return val * 1e-4;
if (/سنتيمتر|سم\b|cm\b/.test(u)) return val * 1e-2;
if (/كيلو|kv|khz|kω|kohm/.test(u)) return val * 1e3;
if (/ميكا|ميغا|mhz|mv\b/.test(u) && !/mev/.test(u)) return val * 1e6;
return val;
}
function trySolveNumerical(rawQuery) {
var nq = expandQuery(rawQuery);
var nums = extractNumbersWithContext(rawQuery);
if (!nums.length) return null;
var hasSolveCue = /احسب|جد|ما مقدار|كم|سعتها|سعتهما|فرق جهد|تردد|طول موجي|عدد لفات|معامل الحث|مقاومه|راده|نواه|عددها الكتلي|زاويه بروستر|معامل انكسار|داله الشغل|عمر النصف/.test(nq);
if (!hasSolveCue && nums.length < 2) return null;
if (/بروستر|استقطاب/.test(nq) && /معامل/.test(nq)) {
var nItem = nums.find(function (x) { return x.val > 1 && x.val < 4; });
if (nItem) {
var thRad = Math.atan(nItem.val);
var thDeg = (thRad * 180) / Math.PI;
return {
title: "حل مسألة زاوية بروستر (الفصل الخامس)",
steps: [
"المعطيات: معامل الانكسار n = " + nItem.val,
"القانون: tan θ_p = n",
"التعويض: tan θ_p = " + nItem.val + "  ⇐  θ_p = arctan(" + nItem.val + ")",
"الناتج بالدرجات: θ_p = " + thDeg.toFixed(2) + "°",
"الناتج بالراديان: θ_p = " + thRad.toFixed(4) + " rad"
],
link: "chapters/ch05.html"
};
}
}
if (/نصف قطر النواه|نصف القطر النووي|عددها الكتلي/.test(nq)) {
var aItem = nums.find(function (x) { return /كتلي|a\s*=/.test(x.ctx) || (x.val >= 2 && x.val <= 260 && x.val === Math.floor(x.val)); });
if (aItem && aItem.val >= 1) {
var A = aItem.val;
var cbrtA = Math.cbrt(A);
var rFm = 1.2 * cbrtA;
var rM = rFm * 1e-15;
return {
title: "حل مسألة نصف قطر النواة (الفصل التاسع)",
steps: [
"المعطيات: العدد الكتلي A = " + A + " ، وثابت نصف القطر r₀ = 1.2 × 10⁻¹⁵ m = 1.2 fm",
"القانون: R = r₀ · A^(1/3)",
"حساب الجذر التكعيبي: (" + A + ")^(1/3) = " + fmtNum(cbrtA),
"نصف القطر بالمتر: R = 1.2 × 10⁻¹⁵ × " + fmtNum(cbrtA) + " = " + fmtNum(rM) + " m",
"نصف القطر بالفيمتومتر: R = " + rFm.toFixed(3) + " fm"
],
link: "chapters/ch09.html"
};
}
}
if (/يونك|فاصله الهدب|شقين/.test(nq) && nums.length >= 3) {
var lam = null, L = null, d = null;
nums.forEach(function (x) {
var sv = scaleByPrefix(x.val, x.unit, x.after);
if (/طول موجي|موجي|nm|نانو/.test(x.ctx) || (sv >= 1e-8 && sv <= 1e-5)) lam = sv < 1e-3 ? sv : x.val * 1e-9;
else if (/بعد الشاشه|شاشه/.test(x.ctx) || (sv >= 0.3 && sv <= 10 && /m\b|متر/.test(x.unit + " " + x.after) && !/mm|ملم/.test(x.unit + " " + x.after))) L = sv;
else if (/بين الشقين|شقين|mm|ملم/.test(x.ctx)) d = sv < 0.1 ? sv : x.val * 1e-3;
});
if (lam && L && d) {
var dy = (lam * L) / d;
return {
title: "حل مسألة تجربة شقي يونك (الفصل الخامس)",
steps: [
"المعطيات بعد التحويل للنظام الدولي (SI): الطول الموجي λ = " + fmtNum(lam) + " m ، بُعد الشاشة L = " + fmtNum(L) + " m ، البعد بين الشقين d = " + fmtNum(d) + " m",
"قانون فاصلة الهدب: Δy = (λ · L) / d",
"التعويض: Δy = (" + fmtNum(lam) + " × " + fmtNum(L) + ") / (" + fmtNum(d) + ")",
"الناتج النهائي: Δy = " + fmtNum(dy) + " m = " + (dy * 1000).toFixed(3) + " mm"
],
link: "labs/ch05-optics.html"
};
}
}
if (/كهروضوءيه|داله الشغل|فوتون|جهد القطع|انبعاث/.test(nq)) {
var lamP = null, freqP = null, wJ = null, wEv = null;
nums.forEach(function (x) {
var sv = scaleByPrefix(x.val, x.unit, x.after);
if (/داله الشغل|شغل/.test(x.ctx) || /ev/i.test(x.unit)) {
if (x.val < 20) { wEv = x.val; wJ = x.val * E_Q; }
else { wJ = sv; wEv = sv / E_Q; }
} else if (/طول موجي|موجي|nm|نانو/.test(x.ctx) || (x.val >= 100 && x.val <= 900)) {
lamP = sv < 1e-4 ? sv : x.val * 1e-9;
} else if (/تردد|hz/.test(x.ctx) || sv > 1e12) {
freqP = sv;
}
});
if (lamP && !freqP) freqP = C / lamP;
if (freqP) {
var EphJ = H * freqP;
var EphEv = EphJ / E_Q;
var stepsPh = [
"المعطيات: تردد الضوء f = " + fmtNum(freqP) + " Hz" + (lamP ? " (الطول الموجي λ = " + fmtNum(lamP) + " m)" : ""),
"طاقة الفوتون الساقط: E = h · f = " + fmtNum(EphJ) + " J = " + EphEv.toFixed(3) + " eV"
];
if (wJ !== null) {
stepsPh.push("دالة الشغل للمعدن: W = " + fmtNum(wJ) + " J = " + wEv.toFixed(3) + " eV");
if (EphJ >= wJ) {
var keJ = EphJ - wJ;
var keEv = keJ / E_Q;
var vs = keJ / E_Q;
var vmax = Math.sqrt((2 * keJ) / M_E);
stepsPh.push("المعادلة الكهروضوئية: KE_max = h·f - W = " + fmtNum(keJ) + " J = " + keEv.toFixed(3) + " eV");
stepsPh.push("جهد القطع (الإيقاف): V_s = KE_max / e = " + vs.toFixed(3) + " V");
stepsPh.push("الانطلاق الأعظم للإلكترونات: v_max = √(2·KE_max / m_e) = " + fmtNum(vmax) + " m/s");
} else {
stepsPh.push("⚠️ النتيجة الفيزيائية: بما أن طاقة الفوتون E أقل من دالة الشغل W، لا يحصل انبعاث كهروضوئي مهما بلغت شدة الضوء الساقط.");
}
}
return { title: "حل مسألة الفوتون والظاهرة الكهروضوئية (الفصل السادس)", steps: stepsPh, link: "labs/ch06-modern.html" };
}
}
if (/متناوب|ممانعه|راده|رنين|عامل القدره|rlc/.test(nq) && nums.length >= 2) {
var R = null, Xl = null, Xc = null, Lval = null, Cval = null, fVal = null, Vt = null;
var isParallel = /توازي/.test(nq);
nums.forEach(function (x) {
var sv = scaleByPrefix(x.val, x.unit, x.after);
if (/مقاومه|\br\s*=/.test(x.ctx) && R === null) R = sv;
else if (/راده حثيه|xl/.test(x.ctx)) Xl = sv;
else if (/راده سعويه|xc/.test(x.ctx)) Xc = sv;
else if (/معامل الحث|محث|هنري|mh|\bh\b/.test(x.ctx)) Lval = sv;
else if (/سعه|متسعه|فاراد|uf|µf/.test(x.ctx)) Cval = sv;
else if (/تردد|hz|هرتز/.test(x.ctx)) fVal = sv;
else if (/فولتيه|جهد|\bv\b|فولت/.test(x.ctx)) Vt = sv;
});
if (fVal && Lval && Xl === null) Xl = 2 * Math.PI * fVal * Lval;
if (fVal && Cval && Xc === null) Xc = 1 / (2 * Math.PI * fVal * Cval);
if (R !== null && (Xl !== null || Xc !== null)) {
var xl0 = Xl || 0, xc0 = Xc || 0;
var stAc = [];
if (!isParallel) {
var Z = Math.hypot(R, xl0 - xc0);
var pf = R / Z;
var phiDeg = (Math.atan2(xl0 - xc0, R) * 180) / Math.PI;
stAc.push("ربط التوالي — المعطيات: R = " + fmtNum(R) + " Ω ، X_L = " + fmtNum(xl0) + " Ω ، X_C = " + fmtNum(xc0) + " Ω");
stAc.push("الممانعة الكلية: Z = √(R² + (X_L - X_C)²) = " + fmtNum(Z) + " Ω");
stAc.push("زاوية فرق الطور: φ = " + phiDeg.toFixed(2) + "° (" + (xl0 > xc0 ? "خواص حثية" : xl0 < xc0 ? "خواص سعوية" : "حالة رنين") + ") ، وعامل القدرة Pf = cosφ = R/Z = " + pf.toFixed(3));
if (Vt !== null) {
var It = Vt / Z;
stAc.push("تيار الدائرة: I = V_T / Z = " + fmtNum(It) + " A");
stAc.push("القدرة الحقيقية: P_real = I² · R = " + fmtNum(It * It * R) + " W ، والظاهرية: P_app = I · V_T = " + fmtNum(It * Vt) + " V·A");
}
if (Lval && Cval) {
var fr = 1 / (2 * Math.PI * Math.sqrt(Lval * Cval));
stAc.push("التردد الرنيني للدائرة: f_r = 1 / (2π√(LC)) = " + fmtNum(fr) + " Hz");
}
return { title: "حل مسألة دائرة التيار المتناوب متوالية الربط (الفصل الثالث)", steps: stAc, link: "labs/ch03-ac.html" };
} else if (Vt !== null && xl0 > 0 && xc0 > 0) {
var Ir = Vt / R, Il = Vt / xl0, Ic = Vt / xc0;
var ItP = Math.hypot(Ir, Ic - Il);
var Zp = Vt / ItP;
var pfP = Ir / ItP;
var phiP = (Math.atan2(Ic - Il, Ir) * 180) / Math.PI;
stAc.push("ربط التوازي (الفولتية متساوية V_T = " + Vt + " V):");
stAc.push("تيارات الفروع: I_R = " + fmtNum(Ir) + " A ، I_L = " + fmtNum(Il) + " A ، I_C = " + fmtNum(Ic) + " A");
stAc.push("التيار الكلي: I_T = √(I_R² + (I_C - I_L)²) = " + fmtNum(ItP) + " A");
stAc.push("الممانعة: Z = V_T / I_T = " + fmtNum(Zp) + " Ω ، زاوية فرق الطور φ = " + phiP.toFixed(2) + "° ، وعامل القدرة Pf = I_R / I_T = " + pfP.toFixed(3));
return { title: "حل مسألة دائرة التيار المتناوب متوازية الربط (الفصل الثالث)", steps: stAc, link: "chapters/ch03.html" };
}
}
}
if (/فاراداي|لفات|فيض|معامل الحث|حث ذاتي|ساق موصله/.test(nq) && nums.length >= 2) {
var Nl = null, dPhi = null, dt = null, Lself = null, Icur = null;
nums.forEach(function (x) {
var sv = scaleByPrefix(x.val, x.unit, x.after);
if (/لفه|لفات|\bn\s*=/.test(x.ctx)) Nl = x.val;
else if (/فيض|wb|ويبر/.test(x.ctx)) dPhi = sv;
else if (/زمن|ثانيه|\bs\b|خلال/.test(x.ctx)) dt = sv;
else if (/معامل الحث|هنري|mh|\bl\s*=/.test(x.ctx)) Lself = sv;
else if (/تيار|امبير|\ba\b/.test(x.ctx)) Icur = sv;
});
if (Nl && dPhi && dt) {
var emf = Nl * (dPhi / dt);
return {
title: "حل مسألة قانون فاراداي في الحث الكهرومغناطيسي (الفصل الثاني)",
steps: [
"المعطيات: عدد اللفات N = " + Nl + " ، تغير الفيض ΔΦ_B = " + fmtNum(dPhi) + " Wb ، الزمن Δt = " + fmtNum(dt) + " s",
"القانون: ε_ind = -N · (ΔΦ_B / Δt)",
"التعويض والناتج: ε_ind = -" + Nl + " × (" + fmtNum(dPhi) + " / " + fmtNum(dt) + ") = -" + fmtNum(emf) + " V"
],
link: "labs/ch02-induction.html"
};
}
if (Lself && Icur) {
var peMag = 0.5 * Lself * Icur * Icur;
return {
title: "حل مسألة الطاقة المغناطيسية المختزنة في المحث (الفصل الثاني)",
steps: [
"المعطيات: معامل الحث الذاتي L = " + fmtNum(Lself) + " H ، التيار المنساب I = " + fmtNum(Icur) + " A",
"قانون الطاقة المغناطيسية: PE = ½ · L · I²",
"التعويض والناتج: PE = 0.5 × " + fmtNum(Lself) + " × (" + fmtNum(Icur) + ")² = " + fmtNum(peMag) + " J"
],
link: "chapters/ch02.html"
};
}
}
if (/متسع|سعتها|سعتهما|فاراد|مايكروفاراد|عازل/.test(nq)) {
var caps = [];
var vCap = null, qCap = null, kVal = null;
nums.forEach(function (x) {
var sv = scaleByPrefix(x.val, x.unit, x.after);
if (/ثابت العزل|عزله|\bk\s*=/.test(x.ctx) && x.val >= 1 && x.val <= 20) kVal = x.val;
else if (/فولت|جهد|\bv\b/.test(x.ctx)) vCap = sv;
else if (/كولوم|شحنه|\bc\b|uc|µc/.test(x.ctx) && !/فاراد|uf|µf/.test(x.ctx)) qCap = sv;
else if (/فاراد|سعه|سعتها|سعتهما|uf|µf|pf/.test(x.ctx) || caps.length < 2) {
var cSi = sv >= 1e-1 ? x.val * 1e-6 : sv;
caps.push({ rawMic: cSi * 1e6, si: cSi });
}
});
if (caps.length >= 2 && (/توازي|توالي/.test(nq))) {
var isSer = /توالي/.test(nq);
var c1 = caps[0].rawMic, c2 = caps[1].rawMic;
var ceqMic = isSer ? (c1 * c2) / (c1 + c2) : c1 + c2;
var st2 = [
"نوع الربط: " + (isSer ? "ربط على التوالي" : "ربط على التوازي") + " — C₁ = " + fmtNum(c1) + " µF ، C₂ = " + fmtNum(c2) + " µF",
isSer
? "قانون التوالي: 1/C_eq = 1/C₁ + 1/C₂  ⇐  C_eq = " + fmtNum(ceqMic) + " µF"
: "قانون التوازي: C_eq = C₁ + C₂ = " + fmtNum(ceqMic) + " µF"
];
if (vCap !== null) {
var qtMic = ceqMic * vCap;
var peTot = 0.5 * (ceqMic * 1e-6) * vCap * vCap;
st2.push("الشحنة الكلية: Q_total = C_eq · ΔV_total = " + fmtNum(qtMic) + " µC");
if (isSer) {
st2.push("في التوالي الشحنة متساوية: Q₁ = Q₂ = Q_total = " + fmtNum(qtMic) + " µC");
st2.push("فرق جهد كل متسعة: ΔV₁ = Q/C₁ = " + fmtNum(qtMic / c1) + " V ، ΔV₂ = Q/C₂ = " + fmtNum(qtMic / c2) + " V");
} else {
st2.push("في التوازي فرق الجهد متساوٍ: ΔV₁ = ΔV₂ = " + vCap + " V");
st2.push("شحنة كل متسعة: Q₁ = C₁·ΔV = " + fmtNum(c1 * vCap) + " µC ، Q₂ = C₂·ΔV = " + fmtNum(c2 * vCap) + " µC");
}
st2.push("الطاقة الكلية المختزنة: PE_total = ½ · C_eq(F) · ΔV² = " + fmtNum(peTot) + " J");
}
return { title: "حل مسألة ربط المتسعات (الفصل الأول)", steps: st2, link: "chapters/ch01.html" };
}
if (caps.length >= 1 && (vCap !== null || qCap !== null)) {
var c0Si = caps[0].si;
var c0Mic = caps[0].rawMic;
var v0 = vCap !== null ? vCap : qCap / c0Si;
var q0Si = c0Si * v0;
var pe0 = 0.5 * c0Si * v0 * v0;
var st1 = [
"المعطيات: السعة C = " + fmtNum(c0Mic) + " µF (" + fmtNum(c0Si) + " F) ، فرق الجهد ΔV = " + fmtNum(v0) + " V",
"الشحنة المختزنة: Q = C · ΔV = " + fmtNum(q0Si * 1e6) + " µC (" + fmtNum(q0Si) + " C)",
"الطاقة الكهربائية المختزنة: PE = ½ · C · (ΔV)² = " + fmtNum(pe0) + " J"
];
if (kVal && kVal > 1) {
var disc = /مفصول/.test(nq);
var ckMic = kVal * c0Mic;
st1.push("بعد إدخال العازل (k = " + kVal + ") تصبح السعة: C_k = k · C = " + fmtNum(ckMic) + " µF");
if (disc) {
st1.push("بما أنها مفصولة تبقى الشحنة ثابتة Q_k = " + fmtNum(q0Si * 1e6) + " µC ، ويقل فرق الجهد إلى ΔV_k = ΔV / k = " + fmtNum(v0 / kVal) + " V ، والطاقة PE_k = " + fmtNum(pe0 / kVal) + " J");
} else {
st1.push("بما أنها متصلة يبقى فرق الجهد ثابتاً ΔV = " + fmtNum(v0) + " V ، وتزداد الشحنة إلى Q_k = k · Q = " + fmtNum(q0Si * 1e6 * kVal) + " µC ، والطاقة PE_k = " + fmtNum(pe0 * kVal) + " J");
}
}
return { title: "حل مسألة المتسعة المفردة والطاقة المختزنة (الفصل الأول)", steps: st1, link: "labs/ch01-capacitor.html" };
}
}
if (/هواءي|موجه كهرومغناطيسيه|مؤرض/.test(nq) && nums.length >= 1) {
var x0 = nums[0];
var sv0 = scaleByPrefix(x0.val, x0.unit, x0.after);
var lamA = /hz|هرتز|تردد|mhz|khz/.test(x0.ctx) || sv0 > 1e4 ? C / sv0 : sv0;
var freqA = C / lamA;
return {
title: "حل مسألة الموجة الكهرومغناطيسية وأطوال الهوائي (الفصل الرابع)",
steps: [
"التردد والطول الموجي: f = " + fmtNum(freqA) + " Hz ، λ = c / f = " + fmtNum(lamA) + " m",
"طول هوائي نصف الموجة (غير المؤرض): L = λ / 2 = " + fmtNum(lamA / 2) + " m",
"طول هوائي ربع الموجة (المؤرض): L = λ / 4 = " + fmtNum(lamA / 4) + " m"
],
link: "labs/ch04-waves.html"
};
}
if (/سينيه|اقصر طول موجي/.test(nq) && nums.length >= 1) {
var vX = scaleByPrefix(nums[0].val, nums[0].unit, nums[0].after);
if (vX > 100) {
var fMax = (E_Q * vX) / H;
var lMin = C / fMax;
return {
title: "حل مسألة أنبوبة الأشعة السينية (الفصل الثامن)",
steps: [
"فرق الجهد المسلط على الأنبوبة: V = " + fmtNum(vX) + " V",
"أعظم تردد لفوتون الأشعة السينية: f_max = (e · V) / h = " + fmtNum(fMax) + " Hz",
"أقصر طول موجي للأشعة السينية: λ_min = c / f_max = " + fmtNum(lMin) + " m = " + fmtNum(lMin * 1e9) + " nm"
],
link: "labs/ch08-laser.html"
};
}
}
return null;
}
var dynamicCurriculumCache = null;
function loadCurriculumOnce() {
if (dynamicCurriculumCache) return Promise.resolve(dynamicCurriculumCache);
var prefix = getRootPrefix();
if (location.protocol === "file:") {
dynamicCurriculumCache = [];
return Promise.resolve([]);
}
return fetch(prefix + "data/curriculum-content.json")
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (data) {
var extra = [];
if (data && Array.isArray(data.chapters)) {
data.chapters.forEach(function (ch) {
extra.push({
ch: ch.num,
tag: "نظرة عامة — " + ch.id,
keys: [ch.title, ch.fullTitle, ch.englishTitle].concat(ch.topics || []),
title: ch.fullTitle,
body: ch.summary + "\n• المفردات الوزارية:\n- " + (ch.topics || []).join("\n- "),
link: "chapters/" + ch.slug + ".html"
});
(ch.laws || []).forEach(function (l) {
extra.push({
ch: ch.num,
tag: "قانون وزاري — الفصل " + ch.num,
keys: [l.name, l.formula, ch.title],
title: l.name + " (" + ch.title + ")",
body: "• الصيغة الرياضية: " + l.formula + "\n• وحدة القياس: " + l.unit + "\n• ملاحظة التطبيق: " + l.notes,
link: "chapters/" + ch.slug + ".html"
});
});
(ch.ministerialFaqs || []).forEach(function (f) {
extra.push({
ch: ch.num,
tag: "سؤال وزاري — الفصل " + ch.num,
keys: [f.q, ch.title],
title: f.q,
body: f.a,
link: "chapters/" + ch.slug + ".html"
});
});
if (ch.lab && ch.lab.workedExample) {
extra.push({
ch: ch.num,
tag: "مثال تطبيقي محلول",
keys: ["مثال", "مسألة", "تجربة", ch.title, ch.lab.goal],
title: "مثال وتجربة " + ch.title,
body: "هدف التجربة: " + ch.lab.goal + "\n• مثال محلول: " + ch.lab.workedExample,
link: "labs/" + ch.labSlug + ".html"
});
}
});
}
dynamicCurriculumCache = extra;
return extra;
})
.catch(function () {
dynamicCurriculumCache = [];
return [];
});
}
var STOP_WORDS = new Set(["ما", "هو", "هي", "من", "في", "عن", "علي", "الى", "الي", "هل", "كيف", "متى", "اين", "اشرح", "عرف", "المقصود", "اذكر", "عدد", "وضح", "بين", "مع", "او", "ان", "كل", "هذا", "هذه", "التي", "الذي"]);
function searchBestAnswers(rawQuery, extraEntries) {
var expanded = expandQuery(rawQuery);
var rawTokens = expanded.split(" ").filter(function (w) { return w.length >= 2 && !STOP_WORDS.has(w); });
var stemmedTokens = rawTokens.map(stemToken);
var adminSd = getLiveAdminData();
var customEin = (adminSd && adminSd.platform && Array.isArray(adminSd.platform.customEinsteinKb)) ? adminSd.platform.customEinsteinKb : [];
var pool = customEin.concat(KB).concat(extraEntries || []);
if (Array.isArray(window.__SEARCH_INDEX__)) {
window.__SEARCH_INDEX__.forEach(function (it) {
pool.push({
ch: 0,
tag: it.typeLabel || "مرجع المنهج",
keys: [it.title, it.keywords || "", it.chapterTitle || ""],
title: it.title,
body: (it.formula ? "القانون: " + it.formula + "\n" : "") + (it.snippet || ""),
link: it.url || "library.html"
});
});
}
var scored = [];
pool.forEach(function (item) {
var titleN = normAr(item.title);
var keysN = normAr((item.keys || []).join(" "));
var bodyN = normAr(item.body);
var score = 0;
if (titleN && expanded.indexOf(titleN) !== -1) score += 18;
(item.keys || []).forEach(function (kw) {
var kn = normAr(kw);
if (kn.length >= 3 && expanded.indexOf(kn) !== -1) score += 12;
});
rawTokens.forEach(function (tok, idx) {
var st = stemmedTokens[idx];
if (titleN.indexOf(tok) !== -1 || (st.length >= 3 && titleN.indexOf(st) !== -1)) score += 6;
if (keysN.indexOf(tok) !== -1 || (st.length >= 3 && keysN.indexOf(st) !== -1)) score += 5;
if (bodyN.indexOf(tok) !== -1 || (st.length >= 3 && bodyN.indexOf(st) !== -1)) score += 2;
});
if (score > 0) scored.push({ item: item, score: score });
});
scored.sort(function (a, b) { return b.score - a.score; });
var unique = [];
var seen = new Set();
for (var i = 0; i < scored.length && unique.length < 3; i++) {
var key = normAr(scored[i].item.title);
if (!seen.has(key)) {
seen.add(key);
unique.push(scored[i]);
}
}
return unique;
}
function getLiveAdminData() {
try {
if (sessionStorage.getItem("rp_admin_active") === "1" && localStorage.getItem("royal_physics_admin_draft_v1")) {
return JSON.parse(localStorage.getItem("royal_physics_admin_draft_v1"));
}
if (localStorage.getItem("royal_physics_published_cache_v1")) {
var pc = JSON.parse(localStorage.getItem("royal_physics_published_cache_v1"));
if (pc && pc.data) return pc.data;
}
} catch (e) {}
return window.__DEFAULT_SITE_DATA__ || {};
}
function getConfiguredGeminiKey() {
try {
var sd = getLiveAdminData();
if (sd && sd.seo && sd.seo.geminiApiKey) return String(sd.seo.geminiApiKey).trim();
return (localStorage.getItem("awael_gemini_key") || "").trim();
} catch (e) {
return "";
}
}
function askGeminiWithContext(question, contextText, apiKey) {
var url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey);
var sys =
"أنت «مساعد أينشتاين الذكي» الرسمي في منصة بوابة أوائل العراق للأستاذ مؤيد سليم الزيدي لفيزياء السادس العلمي في العراق.\n" +
" التزم حصراً بالمنهج العراقي الموحد (الفصول التسعة) وبالتصحيحات العلمية المعتمدة (زاوية بروستر بالدرجات أو الراديان، دي برولي للسرعات غير النسبية v≪c، سلسلة بالمر مرئية وتمتد لفوق البنفسجية، طاقة المحث تختزن بوجود التيار، قوانين التوازي RLC). أجب بالعربية الفصحى الواضحة وبنقاط مرتبة ومعادلات دقيقة.\n" +
(contextText ? "سياق من المنهج:\n" + contextText : "");
return fetch(url, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
system_instruction: { parts: [{ text: sys }] },
contents: [{ role: "user", parts: [{ text: question }] }],
generationConfig: { temperature: 0.25, maxOutputTokens: 700 }
})
})
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (d) {
var txt = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
return txt ? String(txt).trim() : null;
})
.catch(function () { return null; });
}
function answerQuestion(rawQuery) {
var clean = String(rawQuery || "").trim();
if (!clean) return Promise.resolve(null);
var prefix = getRootPrefix();
return loadCurriculumOnce().then(function (extra) {
var solved = trySolveNumerical(clean);
var hits = searchBestAnswers(clean, extra);
if (solved) {
return {
badge: "🧮 حل المسألة الرياضية بالخطوات الوزارية",
title: solved.title,
body: solved.steps.map(function (s, i) { return (i + 1) + ") " + s; }).join("\n"),
link: prefix + solved.link,
linkLabel: "فتح صفحة الفصل / المحاكي للتحقق من القراءات",
related: hits.slice(0, 2).map(function (h) { return h.item.title; })
};
}
var geminiKey = getConfiguredGeminiKey();
var ctxStr = hits.map(function (h) { return h.item.title + ": " + h.item.body; }).join("\n---\n");
if (geminiKey) {
return askGeminiWithContext(clean, ctxStr, geminiKey).then(function (aiTxt) {
if (aiTxt) {
return {
badge: "🧠 إجابة أينشتاين الذكية (منهج العراق المعتمد)",
title: hits[0] ? hits[0].item.title : "توضيح فيزيائي منهجي",
body: aiTxt,
link: prefix + (hits[0] ? hits[0].item.link : "library.html"),
linkLabel: "استعرض القوانين المرتبطة"
};
}
return formatLocalHits(clean, hits, prefix);
});
}
return formatLocalHits(clean, hits, prefix);
});
}
function formatLocalHits(clean, hits, prefix) {
if (hits.length > 0 && hits[0].score >= 3) {
var primary = hits[0].item;
var bodyOut = primary.body;
if (hits.length > 1 && hits[1].score >= Math.max(6, hits[0].score * 0.55)) {
bodyOut += "\n\n📌 معلومة وزارية إضافية (" + hits[1].item.title + "):\n" + hits[1].item.body;
}
return {
badge: primary.tag || "منهج فيزياء السادس العلمي",
title: primary.title,
body: bodyOut,
link: prefix + primary.link,
linkLabel: "فتح الشرح والقوانين التفصيلية"
};
}
var n = normAr(clean);
if (/سلام|مرحبا|هلو|اهلا|من انت|اسمك/.test(n)) {
return {
badge: "مساعد أينشتاين الرسمي",
title: "أهلاً بك في بوابة أوائل العراق!",
body: "أنا مساعد أينشتاين الفيزيائي المطور خصيصاً لطلبة الأستاذ مؤيد سليم الزيدي.\nيمكنك أن تسألني:\n1) أي مسألة رياضية بالأرقام (مثال: «متسعة سعتها 6 مايكروفاراد وفرق جهدها 20 فولت احسب الشحنة والطاقة» أو «دائرة تيار متناوب R=30 و XL=70 و XC=30 والفولتية 100V»).\n2) أي قانون أو تعليل وزاري أو مقارنة في الفصول التسعة (مثال: «علل مصباح النيون»، «قوانين التوازي RLC»، «سلسلة بالمر»، «طاقة الربط النووية»).",
link: prefix + "library.html",
linkLabel: "تصفح مكتبة القوانين الكاملة"
};
}
return {
badge: "دليل المنهج الذكي — الفصول التسعة",
title: "إليك أقرب المراجع المعتمدة لسؤالك في منهج السادس العلمي",
body: "للإجابة الأدق حسب الكتاب الوزاري أو حل مسألتك بالأرقام:\n• لحل مسألة: اكتب المعطيات بالأرقام (مثل السعة C، الفولتية V، المقاومة R، الطول الموجي λ، العدد الكتلي A).\n• لشرح موضوع: اكتب اسم الظاهرة أو رقم الفصل (الفصل 1 المتسعات، الفصل 2 الحث وفاراداي، الفصل 3 التيار المتناوب والرنين، الفصل 4 الموجات والهوائي، الفصل 5 شقي يونك وبروستر، الفصل 6 الكهروضوئية ودي برولي، الفصل 7 الثنائي والترانزستور، الفصل 8 الأطياف والليزر، الفصل 9 النووية).",
link: prefix + "search.html?q=" + encodeURIComponent(clean),
linkLabel: "ابحث عن «" + clean + "» في الكشاف الشامل (153 مرجعاً)"
};
}
function initFloatingEinstein() {
if (document.getElementById("adminWorkspace")) return;
if (document.getElementById("v2EinsteinFab")) return;
var fab = document.createElement("button");
fab.type = "button";
fab.id = "v2EinsteinFab";
fab.className = "v2-einstein-fab";
fab.setAttribute("aria-label", "اسأل مساعد أينشتاين الفيزيائي");
fab.innerHTML = '<i class="fas fa-brain"></i><span>اسأل أينشتاين</span>';
var drawer = document.createElement("div");
drawer.className = "v2-einstein-drawer";
drawer.id = "v2EinsteinDrawer";
drawer.hidden = true;
drawer.innerHTML =
'<div class="v2-ein-head">' +
'<div><strong>🧠 مساعد أينشتاين الذكي</strong><span>يجيب عن القوانين والتعاليل ويحل المسائل فوراً</span></div>' +
'<button type="button" class="v2-ein-close" aria-label="إغلاق">×</button>' +
'</div>' +
'<div class="v2-ein-chips">' +
'<button type="button" data-q="متسعة سعتها 10 uf وفرق جهدها 12 V احسب الشحنة والطاقة">مسألة متسعة</button>' +
'<button type="button" data-q="دائرة تيار متناوب R=30 و XL=80 و XC=40 والفولتية 100 V">مسألة RLC</button>' +
'<button type="button" data-q="علل يتوهج مصباح النيون لحظة فتح المفتاح">تعليل النيون</button>' +
'<button type="button" data-q="الثوابت وتحويل الوحدات">تحويل الوحدات</button>' +
'</div>' +
'<div class="v2-ein-log" id="v2EinFloatLog">' +
'<div class="v2-ein-bubble bot">أهلاً يا بطل الـ 100! اكتب أي سؤال فيزيائي أو مسألة رياضية بالأرقام من الفصول التسعة وسأحلّها لك بالخطوات الوزارية فوراً.</div>' +
'</div>' +
'<form class="v2-ein-form" id="v2EinFloatForm">' +
'<input type="text" id="v2EinFloatInp" placeholder="اسأل عن قانون، تعليل، أو مسألة بالأرقام..." required>' +
'<button type="submit" aria-label="إرسال"><i class="fas fa-paper-plane"></i></button>' +
'</form>';
document.body.appendChild(fab);
document.body.appendChild(drawer);
fab.addEventListener("click", function () {
drawer.hidden = !drawer.hidden;
if (!drawer.hidden) {
var i = document.getElementById("v2EinFloatInp");
if (i) i.focus();
}
});
drawer.querySelector(".v2-ein-close").addEventListener("click", function () { drawer.hidden = true; });
var log = document.getElementById("v2EinFloatLog");
function submitQ(txt) {
var q = String(txt || "").trim();
if (!q) return;
var uDiv = document.createElement("div");
uDiv.className = "v2-ein-bubble user";
uDiv.textContent = q;
log.appendChild(uDiv);
log.scrollTop = log.scrollHeight;
answerQuestion(q).then(function (ans) {
if (!ans) return;
var bDiv = document.createElement("div");
bDiv.className = "v2-ein-bubble bot";
bDiv.innerHTML =
'<span class="v2-ein-tag">' + esc(ans.badge) + '</span>' +
'<strong>' + esc(ans.title) + '</strong>' +
'<p style="white-space:pre-line;margin:6px 0">' + esc(ans.body) + '</p>' +
(ans.link ? '<a href="' + esc(ans.link) + '" class="v2-ein-link">' + esc(ans.linkLabel || "التفاصيل") + ' ←</a>' : '');
log.appendChild(bDiv);
log.scrollTop = log.scrollHeight;
});
}
drawer.querySelectorAll("[data-q]").forEach(function (b) {
b.addEventListener("click", function () { submitQ(b.getAttribute("data-q")); });
});
document.getElementById("v2EinFloatForm").addEventListener("submit", function (e) {
e.preventDefault();
var inp = document.getElementById("v2EinFloatInp");
submitQ(inp.value);
inp.value = "";
});
}
window.__AWAEL_EINSTEIN__ = {
answer: answerQuestion,
solveNumerical: trySolveNumerical
};
document.addEventListener("DOMContentLoaded", function () {
initFloatingEinstein();
});
})();
