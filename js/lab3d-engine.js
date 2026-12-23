(function () {
"use strict";
const THREE_CDN = "https://unpkg.com/three@0.149.0/build/three.min.js";
let threePromise = null;
function loadThree() {
if (window.THREE) return Promise.resolve(window.THREE);
if (threePromise) return threePromise;
threePromise = new Promise(function (resolve, reject) {
const s = document.createElement("script");
s.src = THREE_CDN;
s.async = true;
s.onload = function () { resolve(window.THREE); };
s.onerror = function () { reject(new Error("THREE_LOAD_FAILED")); };
document.head.appendChild(s);
});
return threePromise;
}
function el(tag, cls, text) {
const n = document.createElement(tag);
if (cls) n.className = cls;
if (text !== undefined) n.textContent = text;
return n;
}
const EXPERIMENTS = [
{
id: "ch01-charge",
no: "1",
chapter: "الفصل الأول · المتسعات",
title: "شحن المتسعة ذات الصفيحتين المتوازيتين",
hint: "المس «اغلق المفتاح K» وراقب انتقال الشحنات بين الصفيحتين حتى يتساوى فرق الجهد مع البطارية",
question: "كيف يتم شحن المتسعة ذات الصفيحتين المتوازيتين؟ وما علاقة الشحنة بفرق الجهد؟",
steps: [
"اضبط فرق جهد البطارية (ΔV) من المنزلق السفلي (افتراضياً 12.0 V).",
"اضغط زر «اغلق المفتاح K» لإكمال الدائرة الكهربائية.",
"راقب تراكم الشحنات (+ و −) ونمو خطوط المجال الكهربائي E بين الصفيحتين."
],
tools: ["بطارية مستمرة (0–24 V)", "مفتاح كهربائي K", "صفيحتان متوازيتان", "كلفانوميتر"],
answer: "عند غلق المفتاح ينتقل تيار لحظي تتراكم بسببه شحنتان متساويتان مقداراً ومختلفتان نوعاً على الصفيحتين حتى يتساوى ΔVc مع ΔV البطارية.",
conclusion: "تتناسب الشحنة المختزنة طردياً مع فرق الجهد: Q = C · ΔV، وشدة المجال E = ΔV / d.",
controls: [
{ key: "v", label: "فرق جهد البطارية ΔV", unit: "V", min: 0, max: 24, step: 0.5, val: 12 }
],
actions: [
{ key: "toggleSwitch", labelOn: "افتح المفتاح K", labelOff: "اغلق المفتاح K" },
{ key: "discharge", label: "تفريغ المتسعة" }
],
compute: function (st) {
const C = 88.5;
if (st.switchClosed) {
st.vc = st.vc + (st.v - st.vc) * 0.06;
}
const Q = (C * st.vc) / 1000;
const E = (st.vc / 0.002) / 1000;
return [
{ label: "فرق جهد البطارية ΔV", val: st.v.toFixed(1) + " V", hi: true },
{ label: "فرق جهد المتسعة ΔVc", val: st.vc.toFixed(2) + " V" },
{ label: "الشحنة المختزنة Q", val: Q.toFixed(3) + " nC" },
{ label: "السعة C / المجال E", val: C.toFixed(1) + " pF · " + E.toFixed(1) + " kV/m" }
];
}
},
{
id: "ch01-dielectric",
no: "2",
chapter: "الفصل الأول · المتسعات",
title: "تأثير إدخال العازل الكهربائي (نشاط فراداي)",
hint: "اسحب لوح العازل الكهربائي بين الصفيحتين ولاحظ زيادة السعة C وهبوط فرق الجهد ΔV",
question: "ما تأثير إدخال لوح عازل كهربائي بين صفيحتي متسعة مشحونة ومفصولة عن البطارية؟",
steps: [
"الشحنة المختزنة ثابتة Q = 0.885 nC لأن المتسعة مفصولة.",
"اسحب منزلق «نسبة إدخال العازل» من 0% إلى 100%.",
"قارن تغيّر السعة C وفرق الجهد ΔV باختلاف نوع العازل (K)."
],
tools: ["متسعة مشحونة ومفصولة", "لوح عازل (برافين/ورق/زجاج/بورسلين)", "فولطميتر"],
answer: "يقل فرق الجهد الكهربائي بنسبة ثابت العزل (ΔVk = ΔV / K) وتزداد سعة المتسعة (Ck = K · C) لثبوت الشحنة.",
conclusion: "إدخال العازل يولد مجالاً معاكساً يضعف المجال المحصل فيقل ΔV وتزداد السعة: Ck = K · C.",
controls: [
{ key: "ins", label: "نسبة إدخال العازل", unit: "%", min: 0, max: 100, step: 1, val: 50 },
{ key: "k", label: "ثابت العزل K", unit: "", min: 2.2, max: 6.5, step: 0.1, val: 5.6 }
],
actions: [],
compute: function (st) {
const kEff = 1 + (st.k - 1) * (st.ins / 100);
const C = 88.5 * kEff;
const Q = 0.885;
const V = (Q * 1000) / C;
return [
{ label: "السعة المكافئة C", val: C.toFixed(1) + " pF", hi: true },
{ label: "قراءة الفولطميتر ΔV", val: V.toFixed(2) + " V" },
{ label: "الشحنة Q (ثابتة)", val: Q.toFixed(3) + " nC" },
{ label: "ثابت العزل الفعّال K", val: kEff.toFixed(2) }
];
}
},
{
id: "ch02-induction",
no: "3",
chapter: "الفصل الثاني · الحث الكهرومغناطيسي",
title: "حركة جسيم مشحون في مجالين E و B + الحث",
hint: "غيّر شدة المجال الكهربائي E وشحنة الجسيم q ولاحظ القوة الكهربائية F والتعجيل a",
question: "ما مقدار القوة المؤثرة في جسيم مشحون يتحرك داخل مجال كهربائي منتظم؟",
steps: [
"اضبط شدة المجال E (N/C) وشحنة الجسيم q (μC).",
"حدد كتلة الجسيم m (g) والسرعة الابتدائية v₀ (m/s).",
"راقب مسار الجسيم المنحرف نحو الصفيحة المخالفة لشحنته."
],
tools: ["صفيحتان متوازيتان بمجال E", "مصدر جسيمات مشحونة", "حساس انحراف"],
answer: "يتأثر الجسيم بقوة كهربائية F = q·E باتجاه يوازي المجال فينحرف بمسار مكافئ بتعجيل a = qE / m.",
conclusion: "F = qE (μN) و a = qE / m (mm/s²)، بينما القوة المغناطيسية F = qvB sinθ.",
controls: [
{ key: "e", label: "شدة المجال E", unit: "N/C", min: 1, max: 10, step: 0.5, val: 5 },
{ key: "q", label: "شحنة الجسيم q", unit: "μC", min: 0.5, max: 5, step: 0.5, val: 2 },
{ key: "m", label: "كتلة الجسيم m", unit: "g", min: 0.5, max: 5, step: 0.5, val: 2 }
],
actions: [],
compute: function (st) {
const F = st.q * st.e;
const a = F / st.m;
return [
{ label: "القوة الكهربائية F = qE", val: F.toFixed(1) + " μN", hi: true },
{ label: "التعجيل a = qE / m", val: a.toFixed(2) + " mm/s²" },
{ label: "شدة المجال E", val: st.e.toFixed(1) + " N/C" },
{ label: "اتجاه الانحراف", val: "نحو الصفيحة السالبة" }
];
}
},
{
id: "ch03-rlc",
no: "4",
chapter: "الفصل الثالث · التيار المتناوب",
title: "دائرة RLC المتوالية والرنين الكهربائي",
hint: "حرّك التردد f حتى تتساوى الرادة الحثية XL مع الرادة السعوية XC لتحقيق الرنين",
question: "متى تتحقق حالة الرنين الكهربائي في دائرة توالي RLC؟",
steps: [
"اضبط التردد f (Hz) ومعامل الحث الذاتي L (mH) والسعة C (μF).",
"راقب تغير قيمتي XL و XC واقتراب الممانعة Z من المقاومة R.",
"عند تساوي XL = XC يبلغ التيار أعظم قيمة له."
],
tools: ["مصدر متناوب متغير التردد", "مقاومة R", "محث L", "متسعة C"],
answer: "يتحقق الرنين عند التردد الرنيني fr = 1 / (2π√LC) فتتساوى XL = XC وتصبح Z = R.",
conclusion: "عند الرنين: XL = XC، φ = 0، عامل القدرة Pf = 1، والتيار I في أعظم مقدار.",
controls: [
{ key: "f", label: "التردد f", unit: "Hz", min: 20, max: 200, step: 2, val: 100 },
{ key: "l", label: "معامل الحث L", unit: "mH", min: 10, max: 100, step: 5, val: 50 },
{ key: "c", label: "السعة C", unit: "μF", min: 10, max: 100, step: 5, val: 50 }
],
actions: [],
compute: function (st) {
const w = 2 * Math.PI * st.f;
const XL = w * (st.l / 1000);
const XC = 1 / (w * (st.c / 1e6));
const R = 30;
const Z = Math.sqrt(R * R + Math.pow(XL - XC, 2));
const fr = 1 / (2 * Math.PI * Math.sqrt((st.l / 1000) * (st.c / 1e6)));
return [
{ label: "الرادة الحثية XL", val: XL.toFixed(1) + " Ω" },
{ label: "الرادة السعوية XC", val: XC.toFixed(1) + " Ω" },
{ label: "الممانعة الكلية Z", val: Z.toFixed(1) + " Ω", hi: true },
{ label: "التردد الرنيني fr", val: fr.toFixed(1) + " Hz" }
];
}
},
{
id: "ch04-emwave",
no: "5",
chapter: "الفصل الرابع · الموجات الكهرومغناطيسية",
title: "انتشار الموجة الكهرومغناطيسية (E ⊥ B)",
hint: "شاهد تعامد المجالين الكهربائي والمغناطيسي مع اتجاه انتشار الموجة بسرعة الضوء c",
question: "كيف ينتشر المجالان الكهربائي والمغناطيسي في الموجة الكهرومغناطيسية؟",
steps: [
"غيّر التردد f (MHz) لملاحظة تقارب القمم ونقصان الطول الموجي λ.",
"راقب تعامد الموجة الحمراء (E) مع الموجة السماوية (B) بزاوية 90°.",
"كلاهما متعامدان على محور الانتشار."
],
tools: ["هوائي إرسال ثنائي القطب", "كاشف مجال E", "كاشف مجال B"],
answer: "الموجة الكهرومغناطيسية مستعرضة يتذبذب فيها المجالان E و B بطور واحد ومتعامدان على خط الانتشار.",
conclusion: "سرعة الانتشار في الفراغ ثابتة c = λ · f = 3×10⁸ m/s.",
controls: [
{ key: "fm", label: "التردد f", unit: "MHz", min: 10, max: 300, step: 10, val: 100 },
{ key: "amp", label: "سعة الموجة", unit: "", min: 0.4, max: 1.5, step: 0.1, val: 1.0 }
],
actions: [],
compute: function (st) {
const lam = 300 / st.fm;
return [
{ label: "الطول الموجي λ", val: lam.toFixed(2) + " m", hi: true },
{ label: "التردد f", val: st.fm.toFixed(0) + " MHz" },
{ label: "السرعة في الفراغ c", val: "3.00×10⁸ m/s" },
{ label: "الزاوية بين E و B", val: "90° (متعامدان)" }
];
}
},
{
id: "ch05-young",
no: "6",
chapter: "الفصل الخامس · البصريات الفيزيائية",
title: "تجربة شقي يونك وتداخل الضوء",
hint: "غيّر الطول الموجي λ والبعد بين الشقين d لمراقبة تغيّر فاصلة الهدب Δy",
question: "ما العوامل التي تعتمد عليها فاصلة الهدب المضيئة في تجربة شقي يونك؟",
steps: [
"اضبط الطول الموجي للضوء λ (من البنفسجي 400nm إلى الأحمر 700nm).",
"غيّر البعد بين الشقين d (mm) وبعد الشاشة L (m).",
"لاحظ تغير تباعد أهداب التداخل على الشاشة."
],
tools: ["مصدر ضوء أحادي اللون", "حاجز ذو شقين", "شاشة عرض"],
answer: "تزداد فاصلة الهدب Δy بزيادة الطول الموجي λ وبعد الشاشة L وتقل بزيادة البعد بين الشقين d.",
conclusion: "Δy = (λ · L) / d — وتثبت التجربة الطبيعة الموجية للضوء.",
controls: [
{ key: "lam", label: "الطول الموجي λ", unit: "nm", min: 400, max: 700, step: 10, val: 550 },
{ key: "d", label: "البعد بين الشقين d", unit: "mm", min: 0.2, max: 1.0, step: 0.1, val: 0.5 },
{ key: "L", label: "بعد الشاشة L", unit: "m", min: 0.5, max: 3.0, step: 0.5, val: 1.5 }
],
actions: [],
compute: function (st) {
const dy = ((st.lam * 1e-9) * st.L) / (st.d * 1e-3) * 1000;
return [
{ label: "فاصلة الهدب Δy", val: dy.toFixed(2) + " mm", hi: true },
{ label: "الطول الموجي λ", val: st.lam + " nm" },
{ label: "البعد d", val: st.d.toFixed(1) + " mm" },
{ label: "بعد الشاشة L", val: st.L.toFixed(1) + " m" }
];
}
},
{
id: "ch06-photo",
no: "7",
chapter: "الفصل السادس · الفيزياء الحديثة",
title: "الظاهرة الكهروضوئية (معادلة أينشتاين)",
hint: "قلّل الطول الموجي λ دون العتبة لترى انبعاث الإلكترونات الضوئية فوراً",
question: "ما شرط انبعاث الإلكترونات الضوئية من سطح معدن الصوديوم (W = 2.3 eV)؟",
steps: [
"اضبط الطول الموجي λ للفوتونات الساقطة (nm).",
"ارفع شدة الضوء لزيادة عدد الفوتونات والإلكترونات المنبعثة.",
"راقب الطاقة الحركية العظمى KEmax عندما hf > W."
],
tools: ["أنبوبة مفرغة", "باعث صوديوم W=2.3 eV", "مصدر ضوئي متغير λ"],
answer: "تنبعث الإلكترونات فقط عندما يكون تردد الضوء الساقط أكبر من تردد العتبة (hf > W) وتزداد عددها بزيادة الشدة.",
conclusion: "KEmax = h·f − W — أثبتت الظاهرة الطبيعة الجسيمية (الفوتونية) للضوء.",
controls: [
{ key: "lam", label: "الطول الموجي λ", unit: "nm", min: 200, max: 700, step: 10, val: 360 },
{ key: "int", label: "شدة الضوء", unit: "", min: 1, max: 5, step: 1, val: 3 }
],
actions: [],
compute: function (st) {
const hf = 1240 / st.lam;
const W = 2.3;
const KE = Math.max(0, hf - W);
return [
{ label: "طاقة الفوتون hf", val: hf.toFixed(2) + " eV" },
{ label: "دالة الشغل W", val: W.toFixed(2) + " eV" },
{ label: "الطاقة الحركية KEmax", val: KE.toFixed(2) + " eV", hi: true },
{ label: "حالة الانبعاث", val: KE > 0 ? "انبعاث فعّال ✓" : "لا يوجد انبعاث" }
];
}
},
{
id: "ch07-pn",
no: "8",
chapter: "الفصل السابع · إلكترونيات الحالة الصلبة",
title: "الثنائي البلوري PN (الانحياز الأمامي والعكسي)",
hint: "غيّر فولتية الانحياز V من السالب للموجب ولاحظ تقلّص أو اتساع منطقة الاستنزاف",
question: "ماذا يحدث لمنطقة الاستنزاف وحاجز الجهد عند الانحياز الأمامي والعكسي للثنائي PN؟",
steps: [
"حرّك منزلق الجهد نحو الموجب (+V) لتطبيق الانحياز الأمامي.",
"راقب ضيق منطقة الاستنزاف ومرور التيار.",
"حرّك المنزلق نحو السالب (−V) لملاحظة اتساع منطقة الاستنزاف."
],
tools: ["بلورة سليكون P-N", "مصدر جهد مستمر قابل للعكس", "أميتر"],
answer: "في الانحياز الأمامي يقل عرض منطقة الاستنزاف ويمر تيار، وفي العكسي يتسع الحاجز فينعدم التيار تقريباً.",
conclusion: "يعمل الثنائي PN كمقوّم يسمح بمرور التيار باتجاه واحد فقط.",
controls: [
{ key: "vb", label: "فولتية الانحياز V", unit: "V", min: -5, max: 5, step: 0.5, val: 1.5 }
],
actions: [],
compute: function (st) {
const fwd = st.vb >= 0.7;
const w = Math.max(0.2, 1.5 - st.vb * 0.25);
const I = fwd ? ((st.vb - 0.7) * 18) : 0;
return [
{ label: "نوع الانحياز", val: st.vb >= 0 ? "انحياز أمامي" : "انحياز عكسي", hi: true },
{ label: "عرض منطقة الاستنزاف", val: w.toFixed(2) + " μm" },
{ label: "شدة التيار المار I", val: I.toFixed(1) + " mA" },
{ label: "حاجز الجهد (Si)", val: "0.7 V" }
];
}
},
{
id: "ch08-bohr",
no: "9",
chapter: "الفصل الثامن والتاسع · الذرة والليزر والنواة",
title: "انتقالات ذرة الهيدروجين (نموذج بور والليزر)",
hint: "اختر مستوى الإثارة n₂ ومستوى الهبوط n₁ لحساب طاقة الفوتون المنبعث وطوله الموجي",
question: "كيف تنبعث الأطياف الخطية والليزر وفق نموذج بور للذرة؟",
steps: [
"اختر مستوى الطاقة الأعلى n₂ (من 2 إلى 6).",
"اختر مستوى الطاقة الأدنى n₁ (من 1 إلى 3).",
"شاهد هبوط الإلكترون وانبعاث فوتون بطاقة ΔE = E₂ − E₁."
],
tools: ["ذرة هيدروجين بنموذج بور", "مطياف خطي", "مكبر ضوئي"],
answer: "عند انتقال الإلكترون من مستوى أعلى n₂ إلى أدنى n₁ ينبعث فوتون طاقته ΔE = −13.6(1/n₂² − 1/n₁²) eV.",
conclusion: "السلاسل الطيفية: لايمان (n₁=1)، بالمر المرئية (n₁=2)، باشن (n₁=3).",
controls: [
{ key: "n2", label: "المستوى الأعلى n₂", unit: "", min: 2, max: 6, step: 1, val: 3 },
{ key: "n1", label: "المستوى الأدنى n₁", unit: "", min: 1, max: 3, step: 1, val: 2 }
],
actions: [],
compute: function (st) {
const n1 = Math.min(st.n1, st.n2 - 1);
const dE = 13.6 * (1 / (n1 * n1) - 1 / (st.n2 * st.n2));
const lam = 1240 / dE;
const series = n1 === 1 ? "لايمان (UV)" : (n1 === 2 ? "بالمر (مرئي)" : "باشن (IR)");
return [
{ label: "طاقة الفوتون ΔE", val: dE.toFixed(2) + " eV", hi: true },
{ label: "الطول الموجي λ", val: lam.toFixed(0) + " nm" },
{ label: "السلسلة الطيفية", val: series },
{ label: "الانتقال", val: "n=" + st.n2 + " → n=" + n1 }
];
}
}
];
const EXP_EXTRAS = {
"ch01-charge": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpSPqleLwHqevlAnyuVDucF1",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): متسعة ذات صفيحتين متوازيتين مشحونة ومفصولة عن البطارية، لو مُلئ الحيز بين صفيحتيها بالماء النقي بدلاً من الهواء، فهل يزداد أم يقل فرق الجهد الكهربائي بين صفيحتيها؟ ولماذا؟",
minA: "يقل فرق الجهد الكهربائي بين صفيحتيها بنسبة ثابت عزل الماء (ΔV_k = ΔV / k)؛ لأن المتسعة مفصولة عن المصدر فتبقى الشحنة Q ثابتة، وبإدخال العازل تزداد السعة (C_k = k·C) وبما أن ΔV = Q / C فيقل فرق الجهد.",
reason: function (st) {
return "التعليل العلمي اللحظي: بثبوت سعة المتسعة (C = 88.5 pF) وعند ضبط جهد المصدر على " + st.v.toFixed(1) + " V، تتناسب الشحنة المختزنة طردياً مع فرق الجهد (Q = C·ΔV) ويزداد المجال الكهربائي المنتظم بين الصفيحتين وفق E = ΔV / d.";
}
},
"ch01-dielectric": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpSPqleLwHqevlAnyuVDucF1",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): علل / يقل مقدار المجال الكهربائي بين صفيحتي متسعة مشحونة ومفصولة عن المصدر عند إدخال مادة عازلة بين صفيحتيها؟",
minA: "بسبب تولد مجال كهربائي داخل العازل (E_d) يعاكس بالاتجاه المجال الأصلي بين الصفيحتين (E) وأقل منه مقداراً، فيضعف المجال المحصل (E_k = E / k) ويقل فرق الجهد بنفس النسبة.",
reason: function (st) {
const kEff = (1 + (st.k - 1) * (st.ins / 100)).toFixed(2);
return "التعليل العلمي اللحظي: عند إدخال العازل بنسبة " + st.ins + "% (ثابت العزل الفعّال " + kEff + ") والمتسعة مفصولة (Q ثابتة)، يتولد مجال معاكس داخل العازل فيقل المجال المحصل ويهبط فرق الجهد ΔV وتزداد السعة وفق C_k = k·C.";
}
},
"ch02-induction": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpSy4bLEICfrJq9dBWViDTqV",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): ما الذي يحصل إذا تحرك جسيم مشحون بشحنة موجبة (+q) باتجاه عمودي على خطوط مجال كهربائي منتظم؟",
minA: "يتأثر الجسيم بقوة كهربائية (F_e = q·E) بموازاة خطوط المجال الكهربائي، فينحرف الجسيم عن مساره الأصلي ويتخذ مساراً منحنياً (قطع مكافئ) باتجاه المجال.",
reason: function (st) {
return "التعليل العلمي اللحظي: بتغيير شدة المجال إلى " + st.e + " N/C والشحنة إلى " + st.q + " μC تتغير القوة الكهربائية طردياً (F = q·E = " + (st.q * st.e).toFixed(1) + " μN)، بينما يتناسب التعجيل عكسياً مع الكتلة m وفق قانون نيوتن الثاني (a = F / m).";
}
},
"ch03-rlc": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpRG9RrIcr04Gu1wL4X-9Q5K",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): ما خواص دائرة تيار متناوب متوالية الربط (R-L-C) عندما يكون تردد المصدر أكبر من التردد الرنيني للدائرة؟ ولماذا؟",
minA: "تكون للدائرة خواص حثية؛ لأن زيادة التردد تجعل الرادة الحثية (X_L = 2πfL) تزداد بينما تقل الرادة السعوية (X_C = 1/(2πfC))، فيصبح X_L > X_C وتتقدم الفولتية الكلية على التيار بزاوية فرق طور موجبة.",
reason: function (st) {
const w = 2 * Math.PI * st.f;
const XL = w * (st.l / 1000);
const XC = 1 / (w * (st.c / 1e6));
if (Math.abs(XL - XC) < 3) return "التعليل العلمي اللحظي: تحققت حالة الرنين الكهربائي تقريباً لأن X_L ≈ X_C، فأصبحت الممانعة الكلية بأقل مقدار (Z = R) والتيار بأعظم مقدار وعامل القدرة Pf = 1.";
return XL > XC
? "التعليل العلمي اللحظي: عند التردد " + st.f + " Hz أصبحت الرادة الحثية X_L أكبر من السعوية X_C لأن X_L ∝ f و X_C ∝ 1/f، فللدائرة خواص حثية وتتقدم الفولتية على التيار."
: "التعليل العلمي اللحظي: عند التردد " + st.f + " Hz أصبحت الرادة السعوية X_C أكبر من الحثية X_L بسبب انخفاض التردد أو السعة، فللدائرة خواص سعوية ويتقدم التيار على الفولتية.";
}
},
"ch04-emwave": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpQRFqF67Mj-1rm921okYtVi",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): علامَ يعتمد طول الهوائي اللازم لإرسال أو استقبال الموجات الكهرومغناطيسية بكفاءة عالية؟",
minA: "يعتمد على الطول الموجي (λ) للموجة المرسلة أو المستلمة (وبالتالي على ترددها f حيث λ = c/f)، إذ يجب أن يساوي نصف طول الموجة (λ/2) للهوائي غير المؤرض أو ربع طول الموجة (λ/4) للهوائي المؤرض.",
reason: function (st) {
return "التعليل العلمي اللحظي: بثبوت سرعة الضوء في الفراغ (c = 3×10⁸ m/s)، فإن رفع التردد إلى " + st.fm + " MHz يؤدي إلى نقصان الطول الموجي عكسياً (λ = c / f = " + (300 / st.fm).toFixed(2) + " m) فيقصر طول الهوائي المطلوب للرنين.";
}
},
"ch05-young": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpQUGXO4QuzYUDdraqjS63g7",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): علل / تزداد فاصلة الهدب (Δy) في تجربة شقي يونك عند استعمال ضوء أحمر بدلاً من الضوء الأزرق؟",
minA: "لأن الطول الموجي للضوء الأحمر أكبر من الطول الموجي للضوء الأزرق، وبما أن فاصلة الهدب تتناسب طردياً مع الطول الموجي وفق العلاقة Δy = (λ·L)/d بثبوت L و d، فتزداد فاصلة الهدب.",
reason: function (st) {
return "التعليل العلمي اللحظي: وفق العلاقة Δy = (λ·L)/d، تزداد فاصلة الهدب طردياً بزيادة الطول الموجي (" + st.lam + " nm) أو بُعد الشاشة (" + st.L + " m)، وتقل عكسياً كلما ازداد البعد بين الشقين (" + st.d + " mm).";
}
},
"ch06-photo": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpTk9T6MDKPtFY-kFlEJZcLn",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): ماذا يحصل عند زيادة شدة الضوء الساقط بتردد مؤثر ثابت (أكبر من تردد العتبة) على سطح معدن في الظاهرة الكهروضوئية؟",
minA: "يزداد تيار الإشباع الكهروضوئي لزيادة عدد الإلكترونات الضوئية المنبعثة في الثانية الواحدة، بينما تبقى الطاقة الحركية العظمى للإلكترونات وجهد القطع ثابتين لثبوت التردد.",
reason: function (st) {
const hf = 1240 / st.lam;
return hf > 2.3
? "التعليل العلمي اللحظي: طاقة الفوتون الساقط (" + hf.toFixed(2) + " eV) أكبر من دالة شغل المعدن (2.3 eV) فيحدث انبعاث كهروضوئي فوري، بينما تغيير شدة الضوء (" + st.int + ") يغيّر عدد الإلكترونات المنبعثة فقط دون تغيير KE_max."
: "التعليل العلمي اللحظي: توقف الانبعاث الكهروضوئي كلياً لأن طاقة الفوتون (" + hf.toFixed(2) + " eV) أقل من دالة الشغل (2.3 eV) مهما زادت شدة الضوء الساقط.";
}
},
"ch07-pn": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpTphvC7a8pna2WY64zakeDB",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): علل / يضيق عرض منطقة الاستنزاف ويقل حاجز الجهد في الثنائي البلوري pn عندما يُحيّز بالاتجاه الأمامي؟",
minA: "لأن القطب الموجب للمصدر يدفع الفجوات في المنطقة p نحو الملتقى والقطب السالب يدفع الإلكترونات في المنطقة n نحو الملتقى بعكس المجال الداخلي لحاجز الجهد، فتضيق منطقة الاستنزاف وينساب تيار كبير.",
reason: function (st) {
return st.vb >= 0
? "التعليل العلمي اللحظي: بتسليط فولتية موجبة (+" + st.vb + " V — انحياز أمامي) يعاكس المجال الخارجي مجال حاجز الجهد، فتضيق منطقة الاستنزاف وينساب تيار أمامي عند تخطي 0.7 V للسيليكون."
: "التعليل العلمي اللحظي: بتسليط فولتية سالبة (" + st.vb + " V — انحياز عكسي) تُجذب حاملات الشحنة بعيداً عن الملتقى فتتسع منطقة الاستنزاف ويزداد حاجز الجهد فينعدم التيار عملياً.";
}
},
"ch08-bohr": {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpQbejEsMxpXNKGB2zvdlOjw",
shortId: "i3WrpC1IRSE",
minQ: "وزاري (2013 - 2026): ما السلسلة الطيفية الناتجة عند انتقال إلكترون ذرة الهيدروجين من المستويات العليا إلى المستوى الثاني (n = 2)؟ وأين تقع؟",
minA: "تنتج سلسلة بالمر، وتقع خطوطها في المنطقة المرئية وتمتد بعض خطوطها القصيرة إلى المنطقة فوق البنفسجية.",
reason: function (st) {
const n1 = Math.min(st.n1, st.n2 - 1);
return "التعليل العلمي اللحظي: عند هبوط الإلكترون من المستوى n=" + st.n2 + " إلى n=" + n1 + " ينبعث فوتون طاقته تساوي فرق طاقتي المستويين (ΔE = E₂ − E₁)؛ وكلما كبر فرق الطاقة قصر الطول الموجي λ وفق λ = hc/ΔE.";
}
}
};
function mount(root, portalCfg) {
if (!root) return;
root.innerHTML = "";
const shell = el("section", "b3d-shell");
shell.setAttribute("aria-label", "مختبر بوابة أوائل العراق التفاعلي ثلاثي الأبعاد");
const header = el("div", "b3d-header");
const titleWrap = el("div", "b3d-title-wrap");
const expBadge = el("span", "b3d-ex-no", "1");
const titleText = el("div", "b3d-ex-text");
const titleH = el("strong", "", EXPERIMENTS[0].title);
const titleSub = el("span", "", EXPERIMENTS[0].chapter);
titleText.appendChild(titleH);
titleText.appendChild(titleSub);
titleWrap.appendChild(expBadge);
titleWrap.appendChild(titleText);
const camSeg = el("div", "b3d-seg");
const camPresets = [
{ key: "persp", label: "منظور", pos: [5.5, 4.2, 6.8] },
{ key: "front", label: "أمامي", pos: [0, 2.2, 8.5] },
{ key: "side", label: "جانبي", pos: [8.5, 2.5, 0] },
{ key: "top", label: "علوي", pos: [0, 9.0, 0.2] }
];
let activeCam = "persp";
const camBtns = [];
camPresets.forEach(function (cp) {
const b = el("button", "b3d-seg-btn" + (cp.key === activeCam ? " active" : ""), cp.label);
b.type = "button";
b.addEventListener("click", function () {
activeCam = cp.key;
camBtns.forEach(function (x, i) { x.classList.toggle("active", camPresets[i].key === cp.key); });
if (cameraRef) {
cameraRef.position.set(cp.pos[0], cp.pos[1], cp.pos[2]);
cameraRef.lookAt(0, 0.7, 0);
}
});
camBtns.push(b);
camSeg.appendChild(b);
});
const headerActions = el("div", "b3d-h-actions");
const dimSeg = el("div", "b3d-seg");
const dim3Btn = el("button", "b3d-seg-btn active", "3D");
dim3Btn.type = "button";
const dim2Btn = el("button", "b3d-seg-btn", "2D");
dim2Btn.type = "button";
dimSeg.appendChild(dim3Btn);
dimSeg.appendChild(dim2Btn);
const cleanBtn = el("button", "b3d-btn-sm", "إخفاء التحكم");
cleanBtn.type = "button";
cleanBtn.addEventListener("click", function () {
const clean = shell.classList.toggle("clean-mode");
cleanBtn.classList.toggle("active", clean);
cleanBtn.textContent = clean ? "إظهار التحكم" : "إخفاء التحكم";
});
const boardBtn = el("button", "b3d-btn-sm", "🖥️ وضع السبورة");
boardBtn.type = "button";
boardBtn.addEventListener("click", function () {
const on = shell.classList.toggle("smartboard-mode");
boardBtn.classList.toggle("active", on);
if (on && shell.requestFullscreen) shell.requestFullscreen().catch(function () {});
});
const penBtn = el("button", "b3d-btn-sm", "✏️ قلم الشرح");
penBtn.type = "button";
const clearPenBtn = el("button", "b3d-btn-sm", "🗑️ مسح");
clearPenBtn.type = "button";
clearPenBtn.hidden = true;
const fullBtn = el("button", "b3d-btn-sm", "ملء الشاشة");
fullBtn.type = "button";
fullBtn.addEventListener("click", function () {
if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
else if (shell.requestFullscreen) shell.requestFullscreen().catch(function () {});
});
const vidLink = el("a", "b3d-btn-sm");
vidLink.href = EXP_EXTRAS[EXPERIMENTS[0].id].videoUrl;
vidLink.target = "_blank";
vidLink.rel = "noopener noreferrer";
vidLink.textContent = "🎬 شرح الأستاذ";
const voiceBtn = el("button", "b3d-btn-sm", "🔊 صوتي");
voiceBtn.type = "button";
voiceBtn.addEventListener("click", function () {
if (!("speechSynthesis" in window)) return;
window.speechSynthesis.cancel();
const exp = EXPERIMENTS[curIdx];
const ex = EXP_EXTRAS[exp.id];
const u = new SpeechSynthesisUtterance(exp.title + ". " + exp.answer + " " + (ex ? ex.reason(simState) : ""));
u.lang = "ar-SA";
u.rate = 0.98;
window.speechSynthesis.speak(u);
});
headerActions.appendChild(dimSeg);
headerActions.appendChild(camSeg);
headerActions.appendChild(boardBtn);
headerActions.appendChild(penBtn);
headerActions.appendChild(clearPenBtn);
headerActions.appendChild(voiceBtn);
headerActions.appendChild(vidLink);
headerActions.appendChild(cleanBtn);
headerActions.appendChild(fullBtn);
header.appendChild(titleWrap);
header.appendChild(headerActions);
shell.appendChild(header);
const rail = el("div", "b3d-rail");
const railBtns = [];
EXPERIMENTS.forEach(function (exp, idx) {
const b = el("button", "b3d-rail-btn" + (idx === 0 ? " active" : ""));
b.type = "button";
b.appendChild(el("span", "b3d-rail-no", exp.no));
b.appendChild(el("span", "", exp.title));
b.addEventListener("click", function () { selectExp(idx); });
railBtns.push(b);
rail.appendChild(b);
});
shell.appendChild(rail);
const hintBar = el("div", "b3d-hint");
hintBar.appendChild(el("span", "b3d-hint-dot"));
const hintTxt = el("span", "", EXPERIMENTS[0].hint);
hintBar.appendChild(hintTxt);
shell.appendChild(hintBar);
const main = el("div", "b3d-main");
const viewport = el("div", "b3d-view");
const canvasHost = el("div", "b3d-canvas-host");
const canvas2d = document.createElement("canvas");
canvas2d.className = "b3d-canvas-2d";
canvas2d.hidden = true;
const penCanvas = document.createElement("canvas");
penCanvas.className = "b3d-pen-canvas";
penCanvas.hidden = true;
const labelsLayer = el("div", "b3d-labels-layer");
const fpsBadge = el("div", "b3d-fps", "3D WebGL • 60 fps");
const statusPill = el("div", "b3d-tip", "اسحب للتدوير أو اختر زاوية الكاميرا");
viewport.appendChild(canvasHost);
viewport.appendChild(canvas2d);
viewport.appendChild(penCanvas);
viewport.appendChild(labelsLayer);
viewport.appendChild(fpsBadge);
viewport.appendChild(statusPill);
let penActive = false, drawing = false;
function syncPenSize() {
const w = Math.max(viewport.clientWidth || 680, 320);
const h = Math.max(viewport.clientHeight || 420, 320);
if (penCanvas.width !== w || penCanvas.height !== h) {
penCanvas.width = w;
penCanvas.height = h;
}
}
penBtn.addEventListener("click", function () {
penActive = !penActive;
penBtn.classList.toggle("active", penActive);
penCanvas.hidden = !penActive;
clearPenBtn.hidden = !penActive;
if (penActive) syncPenSize();
});
clearPenBtn.addEventListener("click", function () {
const pctx = penCanvas.getContext("2d");
if (pctx) pctx.clearRect(0, 0, penCanvas.width, penCanvas.height);
});
penCanvas.addEventListener("pointerdown", function (e) {
if (!penActive) return;
drawing = true;
const r = penCanvas.getBoundingClientRect();
const pctx = penCanvas.getContext("2d");
if (!pctx) return;
pctx.strokeStyle = "#fde68a";
pctx.lineWidth = 3.5;
pctx.lineCap = "round";
pctx.beginPath();
pctx.moveTo(e.clientX - r.left, e.clientY - r.top);
});
penCanvas.addEventListener("pointermove", function (e) {
if (!drawing || !penActive) return;
const r = penCanvas.getBoundingClientRect();
const pctx = penCanvas.getContext("2d");
if (!pctx) return;
pctx.lineTo(e.clientX - r.left, e.clientY - r.top);
pctx.stroke();
});
window.addEventListener("pointerup", function () { drawing = false; });
let mode2d = false;
function draw2DView() {
if (!mode2d) return;
const w = Math.max(viewport.clientWidth || 680, 320);
const h = Math.max(viewport.clientHeight || 420, 320);
canvas2d.width = w;
canvas2d.height = h;
const ctx = canvas2d.getContext("2d");
if (!ctx) return;
ctx.fillStyle = "#080b18";
ctx.fillRect(0, 0, w, h);
ctx.strokeStyle = "rgba(56,189,248,0.12)";
ctx.lineWidth = 1;
for (let gx = 0; gx < w; gx += 36) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
for (let gy = 0; gy < h; gy += 36) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
const exp = EXPERIMENTS[curIdx];
const cx = w / 2, cy = h / 2;
ctx.fillStyle = "#B20753";
ctx.fillRect(cx - 80, cy - 90, 16, 180);
ctx.fillStyle = "#2dd4bf";
ctx.fillRect(cx + 64, cy - 90, 16, 180);
if (simState.showField) {
ctx.strokeStyle = "rgba(255,92,156,0.65)";
ctx.lineWidth = 2;
for (let y = -65; y <= 65; y += 26) {
ctx.beginPath(); ctx.moveTo(cx - 60, cy + y); ctx.lineTo(cx + 60, cy + y); ctx.stroke();
}
}
if (simState.showCharges) {
ctx.font = "bold 16px monospace";
ctx.fillStyle = "#ff8fbb";
for (let y = -65; y <= 65; y += 32) ctx.fillText("+", cx - 102, cy + y + 6);
ctx.fillStyle = "#5eead4";
for (let y = -65; y <= 65; y += 32) ctx.fillText("−", cx + 88, cy + y + 6);
}
ctx.fillStyle = "#f2f2f4";
ctx.font = "bold 15px Zain, sans-serif";
ctx.textAlign = "center";
ctx.fillText("وضع الرسم ثنائي الأبعاد (2D) — " + exp.title, cx, 36);
}
dim3Btn.addEventListener("click", function () {
mode2d = false;
dim3Btn.classList.add("active");
dim2Btn.classList.remove("active");
canvasHost.hidden = false;
canvas2d.hidden = true;
fpsBadge.textContent = "3D WebGL • 60 fps";
});
dim2Btn.addEventListener("click", function () {
mode2d = true;
dim2Btn.classList.add("active");
dim3Btn.classList.remove("active");
canvasHost.hidden = true;
canvas2d.hidden = false;
fpsBadge.textContent = "2D Interactive";
draw2DView();
});
const aside = el("aside", "b3d-aside");
const qBox = el("div", "b3d-qbox", EXPERIMENTS[0].question);
const itabs = el("div", "b3d-itabs");
const tabContent = el("div", "b3d-tab-body");
let activeInfoTab = "steps";
const infoTabs = [
{ key: "steps", label: "الخطوات" },
{ key: "tools", label: "الأدوات" },
{ key: "answer", label: "الجواب" },
{ key: "min", label: "سؤال وزاري" }
];
const infoBtns = [];
infoTabs.forEach(function (t) {
const b = el("button", "b3d-itab" + (t.key === activeInfoTab ? " active" : ""), t.label);
b.type = "button";
b.addEventListener("click", function () {
activeInfoTab = t.key;
infoBtns.forEach(function (x, i) { x.classList.toggle("active", infoTabs[i].key === t.key); });
renderInfoTab();
});
infoBtns.push(b);
itabs.appendChild(b);
});
const reasonBox = el("div", "b3d-reason-box");
const readoutsGrid = el("div", "b3d-rbox");
const concBtn = el("button", "b3d-conc-btn", "الاستنتاج العلمي");
concBtn.type = "button";
aside.appendChild(qBox);
aside.appendChild(itabs);
aside.appendChild(tabContent);
aside.appendChild(reasonBox);
aside.appendChild(readoutsGrid);
aside.appendChild(concBtn);
main.appendChild(viewport);
main.appendChild(aside);
shell.appendChild(main);
const footer = el("div", "b3d-footer");
const slidersWrap = el("div", "b3d-sliders");
const togglesWrap = el("div", "b3d-toggles");
footer.appendChild(slidersWrap);
footer.appendChild(togglesWrap);
shell.appendChild(footer);
const modal = el("div", "b3d-modal");
modal.hidden = true;
const mbox = el("div", "b3d-mbox");
const mTitle = el("h4", "", "الاستنتاج العلمي");
const mBody = el("p", "", "");
const mClose = el("button", "b3d-btn-sm", "إغلاق");
mClose.type = "button";
mClose.addEventListener("click", function () { modal.hidden = true; });
modal.addEventListener("click", function (ev) { if (ev.target === modal) modal.hidden = true; });
mbox.appendChild(mTitle);
mbox.appendChild(mBody);
mbox.appendChild(mClose);
modal.appendChild(mbox);
shell.appendChild(modal);
concBtn.addEventListener("click", function () {
const exp = EXPERIMENTS[curIdx];
mTitle.textContent = "الاستنتاج: " + exp.title;
mBody.textContent = exp.conclusion;
modal.hidden = false;
});
root.appendChild(shell);
let curIdx = 0;
const simState = {
v: 12, vc: 0, switchClosed: false,
ins: 50, k: 5.6,
e: 5, q: 2, m: 2,
f: 100, l: 50, c: 50,
fm: 100, amp: 1.0,
lam: 550, d: 0.5, L: 1.5,
int: 3, vb: 1.5,
n2: 3, n1: 2,
paused: false, showField: true, showCharges: true
};
function renderInfoTab() {
const exp = EXPERIMENTS[curIdx];
const ex = EXP_EXTRAS[exp.id];
tabContent.innerHTML = "";
if (activeInfoTab === "steps") {
const ol = el("ol", "b3d-steps");
exp.steps.forEach(function (s) { ol.appendChild(el("li", "", s)); });
tabContent.appendChild(ol);
} else if (activeInfoTab === "tools") {
const ul = el("ul", "b3d-tools");
exp.tools.forEach(function (t) { ul.appendChild(el("li", "", t)); });
tabContent.appendChild(ul);
} else if (activeInfoTab === "min" && ex) {
const wrap = el("div", "b3d-min-wrap");
wrap.appendChild(el("p", "b3d-ans", ex.minQ));
const ansP = el("p", "b3d-min-ans", ex.minA);
ansP.hidden = true;
const revBtn = el("button", "b3d-btn-sm", "إظهار الجواب الوزاري النموذجي");
revBtn.type = "button";
revBtn.addEventListener("click", function () {
ansP.hidden = !ansP.hidden;
revBtn.textContent = ansP.hidden ? "إظهار الجواب الوزاري النموذجي" : "إخفاء الجواب النموذجي";
});
wrap.appendChild(revBtn);
wrap.appendChild(ansP);
tabContent.appendChild(wrap);
} else {
tabContent.appendChild(el("p", "b3d-ans", exp.answer));
}
}
function updateReadouts() {
const exp = EXPERIMENTS[curIdx];
const ex = EXP_EXTRAS[exp.id];
if (ex && typeof ex.reason === "function") {
reasonBox.textContent = "💡 التعليل العلمي التلقائي: " + ex.reason(simState);
}
const rows = exp.compute(simState);
readoutsGrid.innerHTML = "";
rows.forEach(function (r) {
const box = el("div", "b3d-rd" + (r.hi ? " hi" : ""));
box.appendChild(el("span", "b3d-rd-lbl", r.label));
box.appendChild(el("strong", "b3d-rd-val", r.val));
readoutsGrid.appendChild(box);
});
}
function renderControls() {
const exp = EXPERIMENTS[curIdx];
slidersWrap.innerHTML = "";
togglesWrap.innerHTML = "";
exp.controls.forEach(function (c) {
const box = el("label", "b3d-sl");
const top = el("div", "b3d-sl-top");
top.appendChild(el("span", "", c.label));
const valSpan = el("span", "b3d-sl-val", simState[c.key] + (c.unit ? " " + c.unit : ""));
top.appendChild(valSpan);
const inp = document.createElement("input");
inp.type = "range";
inp.min = String(c.min);
inp.max = String(c.max);
inp.step = String(c.step);
inp.value = String(simState[c.key]);
inp.addEventListener("input", function () {
simState[c.key] = parseFloat(inp.value);
valSpan.textContent = simState[c.key] + (c.unit ? " " + c.unit : "");
updateReadouts();
});
box.appendChild(top);
box.appendChild(inp);
slidersWrap.appendChild(box);
});
(exp.actions || []).forEach(function (act) {
const btn = el("button", "b3d-btn-primary");
btn.type = "button";
if (act.key === "toggleSwitch") {
btn.textContent = simState.switchClosed ? act.labelOn : act.labelOff;
btn.addEventListener("click", function () {
simState.switchClosed = !simState.switchClosed;
btn.textContent = simState.switchClosed ? act.labelOn : act.labelOff;
updateReadouts();
});
} else if (act.key === "discharge") {
btn.className = "b3d-btn-sm";
btn.textContent = act.label;
btn.addEventListener("click", function () {
simState.switchClosed = false;
simState.vc = 0;
renderControls();
updateReadouts();
});
}
togglesWrap.appendChild(btn);
});
const labelsBtn = el("button", "b3d-btn-sm" + (simState.showLabels !== false ? " active" : ""), "التسميات");
labelsBtn.type = "button";
labelsBtn.addEventListener("click", function () {
simState.showLabels = simState.showLabels === false ? true : false;
labelsBtn.classList.toggle("active", simState.showLabels);
labelsLayer.hidden = !simState.showLabels;
});
const fieldBtn = el("button", "b3d-btn-sm" + (simState.showField ? " active" : ""), "المجال E");
fieldBtn.type = "button";
fieldBtn.addEventListener("click", function () {
simState.showField = !simState.showField;
fieldBtn.classList.toggle("active", simState.showField);
if (mode2d) draw2DView();
});
const chargesBtn = el("button", "b3d-btn-sm" + (simState.showCharges ? " active" : ""), "الشحنات");
chargesBtn.type = "button";
chargesBtn.addEventListener("click", function () {
simState.showCharges = !simState.showCharges;
chargesBtn.classList.toggle("active", simState.showCharges);
if (mode2d) draw2DView();
});
const slowBtn = el("button", "b3d-btn-sm" + (simState.slow ? " active" : ""), "🐢 عرض بطيء");
slowBtn.type = "button";
slowBtn.addEventListener("click", function () {
simState.slow = !simState.slow;
slowBtn.classList.toggle("active", simState.slow);
});
const pauseBtn = el("button", "b3d-btn-sm" + (simState.paused ? " active" : ""), simState.paused ? "▶ متابعة" : "⏸ إيقاف مؤقت");
pauseBtn.type = "button";
pauseBtn.addEventListener("click", function () {
simState.paused = !simState.paused;
pauseBtn.textContent = simState.paused ? "▶ متابعة" : "⏸ إيقاف مؤقت";
pauseBtn.classList.toggle("active", simState.paused);
});
const resetBtn = el("button", "b3d-btn-sm", "↺ إعادة التجربة");
resetBtn.type = "button";
resetBtn.addEventListener("click", function () {
simState.vc = 0;
simState.switchClosed = false;
exp.controls.forEach(function (c) { simState[c.key] = c.val; });
renderControls();
updateReadouts();
if (mode2d) draw2DView();
});
togglesWrap.appendChild(labelsBtn);
togglesWrap.appendChild(fieldBtn);
togglesWrap.appendChild(chargesBtn);
togglesWrap.appendChild(slowBtn);
togglesWrap.appendChild(pauseBtn);
togglesWrap.appendChild(resetBtn);
}
function selectExp(idx) {
curIdx = idx;
const exp = EXPERIMENTS[curIdx];
const ex = EXP_EXTRAS[exp.id];
railBtns.forEach(function (b, i) { b.classList.toggle("active", i === idx); });
expBadge.textContent = exp.no;
titleH.textContent = exp.title;
titleSub.textContent = exp.chapter;
hintTxt.textContent = exp.hint;
qBox.textContent = exp.question;
if (ex && ex.videoUrl) vidLink.href = ex.videoUrl;
const pctx = penCanvas.getContext("2d");
if (pctx) pctx.clearRect(0, 0, penCanvas.width, penCanvas.height);
if (exp.id === "ch06-photo" && simState.lam > 450) simState.lam = 360;
if (exp.id === "ch05-young" && simState.lam < 400) simState.lam = 550;
renderInfoTab();
renderControls();
updateReadouts();
if (mode2d) draw2DView();
if (rebuildSceneFn) rebuildSceneFn(exp.id);
}
let cameraRef = null;
let rebuildSceneFn = null;
let animId = 0;
function init3D() {
loadThree().then(function (THREE) {
if (!THREE || !canvasHost.isConnected) return;
let renderer;
try {
renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (err) {
fpsBadge.textContent = "وضع الحساب الدقيق (WebGL غير متاح)";
return;
}
const w = Math.max(canvasHost.clientWidth || 720, 320);
const h = Math.max(canvasHost.clientHeight || 420, 320);
renderer.setSize(w, h);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
canvasHost.innerHTML = "";
canvasHost.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
camera.position.set(5.5, 4.2, 6.8);
camera.lookAt(0, 0.7, 0);
cameraRef = camera;
scene.add(new THREE.AmbientLight(0xdbe4ff, 0.75));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
dirLight.position.set(5, 8, 6);
scene.add(dirLight);
const rimLight = new THREE.PointLight(0xb20753, 1.4, 18);
rimLight.position.set(-4, 3, -3);
scene.add(rimLight);
const grid = new THREE.GridHelper(11, 18, 0x26326b, 0x151c3d);
scene.add(grid);
const stageGroup = new THREE.Group();
scene.add(stageGroup);
let dynamicObjs = {};
function clearStage() {
while (stageGroup.children.length) {
const c = stageGroup.children[0];
stageGroup.remove(c);
}
dynamicObjs = {};
}
function buildScene(expId) {
clearStage();
const plateMat1 = new THREE.MeshStandardMaterial({ color: 0xb20753, metalness: 0.45, roughness: 0.35 });
const plateMat2 = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, metalness: 0.45, roughness: 0.35 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.25 });
if (expId === "ch01-charge" || expId === "ch01-dielectric") {
const pGeo = new THREE.BoxGeometry(0.14, 2.2, 2.4);
const leftPlate = new THREE.Mesh(pGeo, plateMat1);
leftPlate.position.set(-1.1, 1.25, 0);
const rightPlate = new THREE.Mesh(pGeo, plateMat2);
rightPlate.position.set(1.1, 1.25, 0);
stageGroup.add(leftPlate, rightPlate);
if (expId === "ch01-charge") {
const bat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.8), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.3 }));
bat.position.set(-3.2, 0.5, 0.8);
const batTop = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.16, 0.84), plateMat1);
batTop.position.set(-3.2, 0.98, 0.8);
const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.5), metalMat);
swBase.position.set(-2.1, 0.1, -1.2);
const lever = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6 }));
lever.position.set(-2.1, 0.35, -1.2);
stageGroup.add(bat, batTop, swBase, lever);
dynamicObjs.lever = lever;
} else {
const slab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 2.2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62 }));
slab.position.set(0, 1.25, 0);
stageGroup.add(slab);
dynamicObjs.slab = slab;
}
} else if (expId === "ch02-induction" || expId === "ch03-rlc") {
const coilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.25 });
for (let i = -3; i <= 3; i++) {
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 14, 36), coilMat);
ring.rotation.y = Math.PI / 2;
ring.position.set(i * 0.32, 1.2, 0);
stageGroup.add(ring);
}
const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.8, 20), expId === "ch02-induction" ? plateMat1 : plateMat2);
core.rotation.z = Math.PI / 2;
core.position.set(0, 1.2, 0);
stageGroup.add(core);
dynamicObjs.core = core;
} else if (expId === "ch04-emwave") {
const ePoints = [];
const bPoints = [];
for (let i = 0; i < 40; i++) {
const z = -4 + i * 0.2;
const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), plateMat1);
s.position.set(0, 1.3, z);
stageGroup.add(s);
ePoints.push(s);
const sb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), plateMat2);
sb.position.set(0, 1.3, z);
stageGroup.add(sb);
bPoints.push(sb);
}
dynamicObjs.ePoints = ePoints;
dynamicObjs.bPoints = bPoints;
} else if (expId === "ch05-young" || expId === "ch06-photo") {
const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.2, 20), plateMat1);
emitter.rotation.z = Math.PI / 2;
emitter.position.set(-3.0, 1.3, 0);
const screen = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.6, 3.4), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
screen.position.set(2.8, 1.3, 0);
const photons = [];
for (let i = 0; i < 10; i++) {
const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b }));
p.position.set(-2.3 + i * 0.5, 1.3, (i % 3 - 1) * 0.25);
stageGroup.add(p);
photons.push(p);
}
stageGroup.add(emitter, screen);
dynamicObjs.photons = photons;
} else if (expId === "ch07-pn") {
const pBlock = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 1.6), plateMat1);
pBlock.position.set(-1.1, 1.1, 0);
const nBlock = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 1.6), plateMat2);
nBlock.position.set(1.1, 1.1, 0);
const dep = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.64, 1.64), new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7 }));
dep.position.set(0, 1.1, 0);
stageGroup.add(pBlock, nBlock, dep);
dynamicObjs.dep = dep;
} else {
const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), plateMat1);
nuc.position.set(0, 1.4, 0);
stageGroup.add(nuc);
const orbits = [];
[1.0, 1.6, 2.2].forEach(function (rad, idx) {
const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.025, 10, 48), metalMat);
ring.rotation.x = Math.PI / 2 + idx * 0.35;
ring.position.set(0, 1.4, 0);
stageGroup.add(ring);
const elec = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), plateMat2);
elec.position.set(rad, 1.4, 0);
stageGroup.add(elec);
orbits.push({ elec: elec, rad: rad, tilt: idx * 0.35, speed: 1.5 - idx * 0.35 });
});
dynamicObjs.orbits = orbits;
}
}
rebuildSceneFn = buildScene;
buildScene(EXPERIMENTS[curIdx].id);
let dragging = false, prevX = 0, yaw = 0.65;
renderer.domElement.addEventListener("pointerdown", function (e) { dragging = true; prevX = e.clientX; });
window.addEventListener("pointerup", function () { dragging = false; });
renderer.domElement.addEventListener("pointermove", function (e) {
if (!dragging) return;
yaw += (e.clientX - prevX) * 0.008;
prevX = e.clientX;
camera.position.x = Math.sin(yaw) * 8.2;
camera.position.z = Math.cos(yaw) * 8.2;
camera.lookAt(0, 0.9, 0);
});
let t = 0;
function animate() {
animId = requestAnimationFrame(animate);
if (!simState.paused) {
t += 0.03;
if (curIdx === 0 && simState.switchClosed) {
updateReadouts();
}
if (dynamicObjs.lever) {
dynamicObjs.lever.rotation.z = simState.switchClosed ? 0 : 0.45;
}
if (dynamicObjs.slab) {
dynamicObjs.slab.position.z = (1 - simState.ins / 100) * 2.4;
}
if (dynamicObjs.core) {
dynamicObjs.core.position.x = Math.sin(t * 1.4) * 1.1;
}
if (dynamicObjs.ePoints) {
dynamicObjs.ePoints.forEach(function (s, i) {
const ph = i * 0.38 - t * (simState.fm / 45);
s.position.y = 1.3 + Math.sin(ph) * simState.amp * 0.9;
dynamicObjs.bPoints[i].position.x = Math.sin(ph) * simState.amp * 0.9;
});
}
if (dynamicObjs.photons) {
dynamicObjs.photons.forEach(function (p) {
p.position.x += 0.06;
if (p.position.x > 2.6) p.position.x = -2.3;
});
}
if (dynamicObjs.dep) {
const sc = Math.max(0.25, 1.5 - simState.vb * 0.22);
dynamicObjs.dep.scale.x = sc;
}
if (dynamicObjs.orbits) {
dynamicObjs.orbits.forEach(function (o) {
const a = t * o.speed;
o.elec.position.x = Math.cos(a) * o.rad;
o.elec.position.z = Math.sin(a) * o.rad * Math.cos(o.tilt);
o.elec.position.y = 1.4 + Math.sin(a) * o.rad * Math.sin(o.tilt);
});
}
}
renderer.render(scene, camera);
}
animate();
window.addEventListener("resize", function () {
if (!canvasHost.isConnected) return;
const nw = Math.max(canvasHost.clientWidth || 720, 320);
const nh = Math.max(canvasHost.clientHeight || 420, 320);
camera.aspect = nw / nh;
camera.updateProjectionMatrix();
renderer.setSize(nw, nh);
});
}).catch(function () {
fpsBadge.textContent = "تم تفعيل وضع الحسابات العلمية الدقيقة";
});
}
selectExp(0);
init3D();
}
window.__RP_LAB3D__ = { mount: mount, experiments: EXPERIMENTS };
})();
