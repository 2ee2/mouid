(function () {
"use strict";
var STORE_KEY = "awael_student_v1";
var CHAPTERS = [
{ id: 1, code: "CH-01", title: "الفصل الأول: المتسعات", lectures: 18, weight: "تقديرية: 20-25 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpSPqleLwHqevlAnyuVDucF1", page: "chapters/ch01.html", lab: "labs/ch01-capacitor.html" },
{ id: 2, code: "CH-02", title: "الفصل الثاني: الحث الكهرومغناطيسي", lectures: 20, weight: "تقديرية: 20-25 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpSy4bLEICfrJq9dBWViDTqV", page: "chapters/ch02.html", lab: "labs/ch02-induction.html" },
{ id: 3, code: "CH-03", title: "الفصل الثالث: التيار المتناوب", lectures: 22, weight: "تقديرية: 20-25 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpRG9RrIcr04Gu1wL4X-9Q5K", page: "chapters/ch03.html", lab: "labs/ch03-ac.html" },
{ id: 4, code: "CH-04", title: "الفصل الرابع: الموجات الكهرومغناطيسية", lectures: 8, weight: "تقديرية: 10-15 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpQRFqF67Mj-1rm921okYtVi", page: "chapters/ch04.html", lab: "labs/ch04-waves.html" },
{ id: 5, code: "CH-05", title: "الفصل الخامس: البصريات الفيزيائية", lectures: 14, weight: "تقديرية: 15-20 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpQUGXO4QuzYUDdraqjS63g7", page: "chapters/ch05.html", lab: "labs/ch05-optics.html" },
{ id: 6, code: "CH-06", title: "الفصل السادس: الفيزياء الحديثة", lectures: 15, weight: "تقديرية: 15-20 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpTk9T6MDKPtFY-kFlEJZcLn", page: "chapters/ch06.html", lab: "labs/ch06-modern.html" },
{ id: 7, code: "CH-07", title: "الفصل السابع: إلكترونيات الحالة الصلبة", lectures: 12, weight: "تقديرية: 15-20 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpTphvC7a8pna2WY64zakeDB", page: "chapters/ch07.html", lab: "labs/ch07-solidstate.html" },
{ id: 8, code: "CH-08", title: "الفصل الثامن: الأطياف الذرية والليزر", lectures: 14, weight: "تقديرية: 15-20 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpQbejEsMxpXNKGB2zvdlOjw", page: "chapters/ch08.html", lab: "labs/ch08-laser.html" },
{ id: 9, code: "CH-09", title: "الفصل التاسع: الفيزياء النووية", lectures: 10, weight: "تقديرية: 10-15 درجة", playlist: "https://www.youtube.com/playlist?list=PLN31gUFodYpSB0KWHV-wb1xZbYVpXr_ql", page: "chapters/ch09.html", lab: "labs/ch09-nuclear.html" }
];
var GOVERNORATES = [
"بغداد", "نينوى", "البصرة", "أربيل", "كركوك", "النجف الأشرف",
"كربلاء المقدسة", "بابل", "الأنبار", "ذي قار", "ديالى", "صلاح الدين",
"واسط", "ميسان", "المثنى", "القادسية", "دهوك", "السليمانية"
];
var QUIZ_BANK = [
{ id: "q1a", ch: 1, topic: "إدخال العازل في متسعة مفصولة", q: "متسعة ذات الصفيحتين المتوازيتين مشحونة ومفصولة عن البطارية، أُدخل عازل كهربائي ثابت عزله (k = 2) يملأ الحيز بين صفيحتيها، فإن فرق الجهد الكهربائي بين صفيحتيها:", opts: ["يزداد إلى الضعف", "يقل إلى النصف", "يبقى ثابتاً", "يقل إلى الربع"], ans: 1, exp: "لأن المتسعة مفصولة تبقى الشحنة ثابتة، ويقل فرق الجهد بنسبة ثابت العزل وفق العلاقة: ΔV_k = ΔV / k = ΔV / 2." },
{ id: "q1b", ch: 1, topic: "الطاقة المختزنة في المتسعة", q: "إذا تضاعف فرق الجهد الكهربائي بين صفيحتي متسعة ذات سعة ثابتة (C)، فإن الطاقة الكهربائية المختزنة في مجالها الكهربائي (PE):", opts: ["تتضاعف مرتين", "تزداد إلى أربعة أمثال ما كانت عليه", "تقل إلى النصف", "تبقى ثابتة"], ans: 1, exp: "حسب العلاقة PE = ½ C (ΔV)² تتناسب الطاقة المختزنة طردياً مع مربع فرق الجهد عند ثبوت السعة." },
{ id: "q1c", ch: 1, topic: "ربط المتسعات على التوازي", q: "الغرض الفيزيائي الأساسي من ربط عدة متسعات على التوازي هو الحصول على:", opts: ["سعة مكافئة صغيرة لتحمل فولتية عالية", "سعة مكافئة كبيرة لخزن شحنة كبيرة بفرق جهد واطئ", "شحنة متساوية على جميع المتسعات دائماً", "تقليل المساحة السطحية المتقابلة"], ans: 1, exp: "في ربط التوازي تزداد المساحة السطحية المتقابلة لصفيحتي المتسعة المكافئة فتكون C_eq = C₁ + C₂ + ... أكبر من أكبر سعة." },
{ id: "q1d", ch: 1, topic: "دائرة شحن المتسعة RC", q: "لحظة إغلاق المفتاح في دائرة شحن المتسعة (R-C) المتصلة ببطارية فولتيتها V، يكون تيار الشحن مساوياً لـ:", opts: ["صفر", "I = V / R (أعظم مقدار)", "نصف التيار الأعظم", "ما لا نهاية"], ans: 1, exp: "لحظة الإغلاق تكون المتسعة غير مشحونة (ΔV_c = 0)، فيكون تيار الشحن بأعظم مقدار I₀ = V_battery / R ثم يتلاشى إلى الصفر عند اكتمال الشحن." },
{ id: "q2a", ch: 2, topic: "قانون فاراداي ولنز", q: "الإشارة السالبة في قانون فاراداي للحث الكهرومغناطيسي ε_ind = -N (ΔΦ_B / Δt) وُضعت على وفق:", opts: ["قانون أوم", "قانون لنز للدلالة على قطبية القوة الدافعة المحتثة", "قانون كولوم", "قاعدة الكف اليمنى للشحنة"], ans: 1, exp: "تدل الإشارة السالبة وفق قانون لنز على أن القوة الدافعة المحتثة تولد تياراً محتثاً يعاكس بتأثيره المسبب الذي ولّده." },
{ id: "q2b", ch: 2, topic: "الطاقة المغناطيسية في المحث", q: "العبارة العلمية الدقيقة حول الطاقة المغناطيسية المختزنة في المحث الصرف (PE = ½ L I²) هي:", opts: ["تُختزن فقط عند ثبوت التيار عند مقداره الأعظم حصراً", "تُختزن في المجال المغناطيسي للمحث بوجود التيار المنساب فيه وتتناسب طردياً مع مربع التيار الآني أو الثابت", "تعتمد على مقاومة أسلاك الملف فقط", "تُقاس بوحدة الواط (Watt)"], ans: 1, exp: "الطاقة المغناطيسية PE = ½ L I² تختزن بوجود التيار المنساب في المحث في أي لحظة، وليس شرطاً أن يكون التيار في مقداره الأعظم فقط." },
{ id: "q2c", ch: 2, topic: "التيارات الدوامة", q: "لتقليل خسائر الطاقة الناتجة عن التيارات الدوامة (Eddy Currents) في قلوب المحولات الكهربائية، يُصنع القلب بشكل:", opts: ["قطعة حديد صلبة متصلة", "صفائح من الحديد المطاوع معزولة عن بعضها ومكبوسة بموازاة الفيض", "قالب من النحاس النقي", "أسطوانة ألمنيوم مصمتة"], ans: 1, exp: "تُصنع بشكل صفائح معزولة ومكبوسة لتزداد المقاومة الكهربائية داخل القلب فتقل التيارات الدوامة وتقل خسائر الحرارة." },
{ id: "q2d", ch: 2, topic: "القوة الدافعة الحركية", q: "ساق موصلة طولها L تتحرك بسرعة v عمودياً على مجال مغناطيسي منتظم B، فإن القوة الدافعة الكهربائية الحركية (ε_mot) تساوي:", opts: ["v · B · L", "B / (v · L)", "½ L v²", "N · B · A"], ans: 0, exp: "عند الحركة العمودية (θ = 90°، sin90° = 1) تكون القوة الدافعة الحركية ε_mot = v B L sinθ = v B L." },
{ id: "q3a", ch: 3, topic: "قوانين ربط التوازي RLC", q: "في دائرة تيار متناوب متوازية الربط تحتوي مقاومة صرف ومحث صرف ومتسعة ذات سعة صرف (R-L-C)، أي العلاقات التالية صحيحة للتيار الكلي وزاوية فرق الطور؟", opts: ["I_T = I_R + I_L + I_C", "I_T = √(I_R² + (I_C - I_L)²) و tanφ = (I_C - I_L)/I_R", "V_T = √(V_R² + (V_L - V_C)²)", "cosφ = Z / R"], ans: 1, exp: "في ربط التوازي تكون الفولتية متساوية (V_R=V_L=V_C=V_T)، ويُحسب التيار الكلي اتجاهياً: I_T = √(I_R² + (I_C - I_L)²) وعامل القدرة cosφ = I_R / I_T." },
{ id: "q3b", ch: 3, topic: "الرنين في دوائر التيار المتناوب", q: "عند تحقق حالة الرنين الكهربائي في دائرة تيار متناوب متوالية الربط (R-L-C)، يكون عامل القدرة (Pf) وزاوية فرق الطور (φ):", opts: ["Pf = 0 و φ = 90°", "Pf = 1 و φ = 0°", "Pf = 0.5 و φ = 60°", "Pf > 1"], ans: 1, exp: "في الرنين تتساوى X_L = X_C وتكون الممانعة بأقل مقدار Z = R، فتكون φ = 0° وعامل القدرة Pf = cos0° = 1." },
{ id: "q3c", ch: 3, topic: "الرادة السعوية والتردد", q: "عند زيادة تردد فولتية المصدر المتناوب (f) مع بقاء فولتيته ثابتة في دائرة متسعة ذات سعة صرف، فإن الرادة السعوية (X_C) والتيار (I_C):", opts: ["تقل X_C ويزداد تيار الدائرة I_C", "تزداد X_C ويقل التيار", "تبقيان ثابتتين", "تقل X_C ويقل التيار"], ans: 0, exp: "لأن X_C = 1/(2πfC) تتناسب عكسياً مع التردد، فبزيادة التردد تقل X_C ويزداد التيار حسب I_C = V_C / X_C." },
{ id: "q3d", ch: 3, topic: "القدرة في المحث الصرف", q: "القدرة المتوسطة لدورة كاملة أو لعدد صحيح من الدورات في دائرة تيار متناوب تحتوي محثاً صرفاً تساوي:", opts: ["I_max · V_max", "صفراً", "½ I_max · V_max", "I_eff² · X_L"], ans: 1, exp: "صفراً؛ لأن الطاقة تُختزن في المجال المغناطيسي للمحث خلال ربع الدورة وتُعاد جميعها للمصدر في الربع الذي يليه بدون استهلاك حراري." },
{ id: "q4a", ch: 4, topic: "خصائص الموجات الكهرومغناطيسية", q: "تنتشر الموجات الكهرومغناطيسية في الفراغ بحيث يكون متجها المجال الكهربائي E والمغناطيسي B:", opts: ["متوازيين وبفرق طور 90°", "متعامدين مع بعضهما وعموديين على خط الانتشار وبنفس الطور", "طوليين باتجاه الانتشار", "مختلفين في التردد"], ans: 1, exp: "الموجات الكهرومغناطيسية مستعرضة يتذبذب فيها E و B متعامدين وبنفس الطور وعموديين على اتجاه انتشار الموجة." },
{ id: "q4b", ch: 4, topic: "طول الهوائي المؤرض", q: "إذا كان الطول الموجي للموجة الكهرومغناطيسية المراد إرسالها (λ = 4 m)، فإن طول الهوائي المؤرض اللازم لتحقيق أفضل إرسال يساوي:", opts: ["4 m", "2 m", "1 m", "0.5 m"], ans: 2, exp: "طول الهوائي المؤرض يساوي ربع الطول الموجي: L = λ / 4 = 4 / 4 = 1 m." },
{ id: "q4c", ch: 4, topic: "تيار الإزاحة لماكسويل", q: "يتناسب تيار الإزاحة (I_d) الذي افترضه ماكسويل في الحيز بين صفيحتي المتسعة طردياً مع:", opts: ["مقاومة الأسلاك", "المعدل الزمني للتغير في المجال الكهربائي (ΔE/Δt)", "ثابت الجذب العام", "المجال المغناطيسي الثابت للأرض"], ans: 1, exp: "تيار الإزاحة يرافق المجال الكهربائي المتغير مع الزمن في الفضاء ويتناسب طردياً مع المعدل الزمني لتغير المجال الكهربائي ΔE/Δt." },
{ id: "q4d", ch: 4, topic: "التضمين", q: "عملية تحميل موجة المعلومات (سمعية واطئة التردد) على موجة حاملة (راديوية عالية التردد) تُسمى:", opts: ["التوليف (الرنين)", "التضمين (Modulation)", "الاستقطاب", "الحيود"], ans: 1, exp: "التضمين هو تحميل الإشارة السمعية على موجة حاملة عالية التردد (تضمين سعة AM أو تردد FM أو طور PM) ليتسنى إرسالها لمسافات بعيدة." },
{ id: "q5a", ch: 5, topic: "زاوية بروستر والاستقطاب", q: "في قانون بروستر للاستقطاب بالانعكاس (tan θ_p = n)، تُعبّر زاوية الاستقطاب (زاوية بروستر θ_p) علمياً بـ:", opts: ["وحدة النيوتن", "الدرجات الستينية (°) أو الراديان (rad) بينما معامل الانكسار n مجرد من الوحدات", "وحدة المتر (m)", "لا تمتلك أي تمثيل زاوي"], ans: 1, exp: "معامل الانكسار n كمية مجردة من الوحدات، أما زاوية بروستر θ_p فتُقاس بالدرجات (°) أو الراديان (rad)." },
{ id: "q5b", ch: 5, topic: "تجربة شقي يونك", q: "في تجربة شقي يونك، تحصل زيادة في فاصلة الهدب (Δy) عند:", opts: ["تقليل بعد الشاشة L", "زيادة البعد بين الشقين d", "استعمال ضوء أطول موجياً (مثل الأحمر بدل البنفسجي) أو تقليل d", "إغراق التجربة بالماء"], ans: 2, exp: "وفق العلاقة Δy = λ·L / d تتناسب فاصلة الهدب طردياً مع الطول الموجي λ وبعد الشاشة L وعكسياً مع البعد بين الشقين d." },
{ id: "q5c", ch: 5, topic: "التداخل في الأغشية الرقيقة", q: "يعتمد التداخل في الأغشية الرقيقة (كغشاء فقاعة الصابون) على عاملين أساسيين هما:", opts: ["سمك الغشاء وانقلاب الطور للموجة المنعكسة عن السطح الأمامي", "درجة الحرارة والضغط الجوي", "شدة المصدر وسرعة الصوت", "كتلة الإلكترون فقط"], ans: 0, exp: "يتحدد نوع التداخل بطول المسار البصري داخل الغشاء (2nt) وانقلاب الطور بمقدار π rad (أي λ/2) عند الانعكاس عن وسط أكبر كثافة ضوئية." },
{ id: "q5d", ch: 5, topic: "استطارة الضوء", q: "تتناسب شدة الضوء المستطار بوساطة دقائق الغلاف الجوي (التي أقطارها تقارب أو أصغر من الطول الموجي) عكسياً مع:", opts: ["الجذر التربيعي للطول الموجي", "الأس الرابع للطول الموجي (1 / λ⁴)", "سرعة الضوء في الفراغ", "مربع التردد عكسياً"], ans: 1, exp: "تتناسب شدة الاستطارة عكسياً مع الأس الرابع للطول الموجي (I ∝ 1/λ⁴)، لذلك تُستطار الموجات القصيرة (الزرقاء) بنسبة أكبر فتظهر السماء زرقاء." },
{ id: "q6a", ch: 6, topic: "قانون دي برولي", q: "تُطبق علاقة طول موجة دي برولي المرافقة للجسيم المادي (λ = h / mv) بصيغتها الكلاسيكية بشرط:", opts: ["أن يتحرك الجسيم بسرعة تقارب سرعة الضوء", "السرعات غير النسبية (v ≪ c) حيث تبقى كتلة الجسيم ثابتة تقريباً", "أن يكون الجسيم عديم الكتلة كالفوتون", "درجات الحرارة العالية فقط"], ans: 1, exp: "الصيغة λ = h/(mv) تُطبّق عند السرعات غير النسبية (v ≪ c)؛ أما عند السرعات النسبية العالية فيُستعمل الزخم النسبي p = γmv." },
{ id: "q6b", ch: 6, topic: "الظاهرة الكهروضوئية", q: "عند مضاعفة شدة الضوء الساقط بتردد مؤثر ثابت (f > f₀) على سطح معدن في الخلية الكهروضوئية، فإن الذي يتضاعف هو:", opts: ["الطاقة الحركية العظمى للإلكترونات الضوئية KE_max", "تيار الإشباع الكهروضوئي", "جهد القطع (الإيقاف) V_s", "دالة الشغل للمعدن W"], ans: 1, exp: "مضاعفة شدة الضوء تعني مضاعفة عدد الفوتونات الساقطة في الثانية فيتضاعف تيار الإشباع، بينما تعتمد KE_max و V_s على التردد فقط." },
{ id: "q6c", ch: 6, topic: "إشعاع الجسم الأسود وإزاحة فين", q: "وفق قانون إزاحة فين (λ_m · T = 2.898 × 10⁻³ m·K)، عند ارتفاع درجة الحرارة المطلقة للجسم الأسود فإن ذروة التوزيع الموجي:", opts: ["تنزاح نحو الأطوال الموجية الأقصر", "تنزاح نحو الأطوال الموجية الأطول", "تبقى ثابتة الموقع", "تنعدم كلياً"], ans: 0, exp: "يتناسب الطول الموجي المقابل لذروة الإشعاع λ_m عكسياً مع درجة الحرارة المطلقة بالكلفن T." },
{ id: "q6d", ch: 6, topic: "مبدأ اللادقة لهايزنبرغ", q: "أقل لادقة ممكنة في حاصل ضرب اللادقة في الموضع واللادقة في الزخم (Δx · Δp) تساوي:", opts: ["h / (4π)", "h · c", "2π · h", "صفراً"], ans: 0, exp: "حسب مبدأ اللادقة لهايزنبرغ: Δx · Δp ≥ h / (4π)، فلا يمكن قياس موضع وزخم جسيم كمّي في آن واحد بدقة تامة." },
{ id: "q7a", ch: 7, topic: "حزم الطاقة في المواد", q: "تتميز شبه الموصلات النقية عند درجة الصفر المطلق (0 K) بأن:", opts: ["حزمة التوصيل مملوءة بالإلكترونات", "حزمة التكافؤ مملوءة وحزمة التوصيل خالية وثغرة الطاقة المحظورة ضيقة نسبياً (كالسيليكون 1.1 eV عند حرارة الغرفة)", "حزمة التكافؤ وحزمة التوصيل متداخلتان", "ثغرة الطاقة المحظورة كبيرة جداً (> 5 eV)"], ans: 1, exp: "عند 0 K يسلك شبه الموصل النقي سلوك العازل لأن حزمة التوصيل خالية، لكن ثغرة الطاقة فيه صغيرة نسبياً مقارنة بالعوازل." },
{ id: "q7b", ch: 7, topic: "التطعيم وشبه الموصل نوع N و P", q: "للحصول على بلورة شبه موصل من النوع السالب (N-type)، يُطعّم السيليكون النقي بشوائب ذراتها:", opts: ["ثلاثية التكافؤ مثل البورون", "خماسية التكافؤ (مانحة) مثل الأنتيمون أو الفسفور، وتبقى البلورة متعادلة كهربائياً", "ثنائية التكافؤ", "غازات نبيلة"], ans: 1, exp: "الشوائب خماسية التكافؤ تمنح إلكتروناً حراً لحزمة التوصيل وتصبح حاملات الشحنة الأغلبية إلكترونات، مع بقاء صافي شحنة البلورة متعادلاً." },
{ id: "q7c", ch: 7, topic: "الثنائي البلوري pn", q: "تتولد منطقة الاستنزاف على جانبي الملتقى في الثنائي البلوري (pn) بسبب:", opts: ["تسليط مجال مغناطيسي خارجي", "انتشار الإلكترونات عبر الملتقى وإعادة التحامها مع الفجوات تاركة أيونات موجبة وسالبة مقيدة", "ارتفاع حرارة المحيط فقط", "تداخل حزمتي التوصيل"], ans: 1, exp: "تناضح (انتشار) الإلكترونات من N إلى P والتحامها مع الفجوات قرب الملتقى يترك أيونات موجبة في N وسالبة في P تُكوّن حاجز الجهد." },
{ id: "q7d", ch: 7, topic: "الترانزستور", q: "في الترانزستور ثنائي القطبية (pnp أو npn)، تتميز منطقة القاعدة (Base) بأنها:", opts: ["واسعة جداً وعالية الشوائب", "رقيقة جداً وقليلة الشوائب نسبةً للباعث", "أكبر حجماً من الجامع", "مصنوعة من النحاس"], ans: 1, exp: "تُصنع القاعدة رقيقة وقليلة التطعيم لتقليل نسبة الالتحام فيها وضمان عبور أغلب الحاملات المحقونة من الباعث إلى الجامع." },
{ id: "q8a", ch: 8, topic: "سلسلة بالمر في ذرة الهيدروجين", q: "الوصف العلمي الدقيق لموقع خطوط سلسلة بالمر (الانتقال من n > 2 إلى n_f = 2) في طيف ذرة الهيدروجين هو:", opts: ["تقع جميع خطوطها في المنطقة تحت الحمراء البعيدة", "تقع خطوطها في المنطقة المرئية وتمتد بعض خطوطها إلى المنطقة فوق البنفسجية القريبة", "تقع في منطقة الموجات الراديوية", "طيف مستمر غير خطي"], ans: 1, exp: "وفق الكتاب المنهجي، تقع خطوط سلسلة بالمر في المنطقة المرئية وتمتد بعض خطوطها حتى المنطقة فوق البنفسجية." },
{ id: "q8b", ch: 8, topic: "الأشعة السينية", q: "يعتمد أقصر طول موجي لفوتون الأشعة السينية في الطيف المستمر (λ_min = hc / eV) على:", opts: ["العدد الذري لمادة الهدف فقط", "فرق الجهد الكهربائي المسلط (V) بين المصعد والمهبط في الأنبوبة فقط", "درجة حرارة خويط التسخين", "كتلة نواة الهدف"], ans: 1, exp: "عندما تتحول كامل الطاقة الحركية للإلكترون المعجل (eV) إلى فوتون واحد للأشعة السينية فإن λ_min = hc / (eV) يعتمد عكسياً على فرق الجهد V." },
{ id: "q8c", ch: 8, topic: "تأثير كومبتن", q: "تُعد ظاهرة تأثير كومبتن (زيادة الطول الموجي لفوتون الأشعة السينية المستطار عن إلكترون حر) أحد الأدلة المهمة على:", opts: ["السلوك الموجي للضوء", "السلوك الدقائقي (الجسيمي) للموجات الكهرومغناطيسية", "انكسار الصوت", "الاستقطاب بالانعكاس"], ans: 1, exp: "تُفسر ظاهرة كومبتن بتصادم مرن بين الفوتون كجسيم يمتلك زخماً والإلكترون الحر وفق قانوني حفظ الطاقة والزخم." },
{ id: "q8d", ch: 8, topic: "أسس عمل الليزر", q: "الشرط الأساسي لتوليد وتضخيم الضوء بالانبعاث المحفز في الوسط الفعال لليزر هو تحقيق:", opts: ["التوزيع الحراري الاعتيادي لبولتزمان", "التوزيع المعكوس (N₂ > N₁) بوجود مستوى شبه مستقر والضخ المناسب", "تبريد الذرات إلى الصفر المطلق دائماً", "الامتصاص التلقائي فقط"], ans: 1, exp: "يتطلب فعل الليزر تحقيق التوزيع المعكوس بحيث يكون عدد الذرات في المستوى المتهيج شبه المستقر أكبر من عددها في المستوى الأوطأ." },
{ id: "q9a", ch: 9, topic: "نصف القطر النووي وكثافة النواة", q: "نسبة نصف قطر نواة عددها الكتلي (A₁ = 27) إلى نصف قطر نواة عددها الكتلي (A₂ = 8) تساوي:", opts: ["27 / 8", "3 / 2", "9 / 4", "1 / 1"], ans: 1, exp: "بما أن R = r₀ · A^(1/3)، فإن R₁ / R₂ = (27 / 8)^(1/3) = 3 / 2." },
{ id: "q9b", ch: 9, topic: "طاقة الربط النووية واستقرار النوى", q: "وفق منحني معدل طاقة الربط النووية لكل نيوكليون (E_b / A)، كيف يمكن للنوى الثقيلة جداً (مثل ²³⁵U) أن تصبح أكثر استقراراً؟", opts: ["باندماجها لتكوين نوى أثقل", "بانشطارها إلى نوى متوسطة الكتلة ذات معدل طاقة ربط أعلى", "بفقدان غلافها الإلكتروني فقط", "بتسخينها حرارياً"], ans: 1, exp: "النوى الثقيلة تنشطر إلى نوى متوسطة أكثر استقراراً، بينما النوى الخفيفة تندمج لتكوين نوى أثقل تقترب من قمة الاستقرار (الحديد ⁵⁶Fe)." },
{ id: "q9c", ch: 9, topic: "شحنة النواة", q: "تساوي شحنة النواة الموجبة (q) بدلالة العدد الذري (Z) وشحنة الإلكترون الأساسية (e):", opts: ["q = A · e", "q = +Z · e", "q = (A - Z) · e", "q = Z² · e"], ans: 1, exp: "تعود شحنة النواة للبروتونات الموجبة فقط (والنيوترونات متعادلة)، لذا q = +Z · e." },
{ id: "q9d", ch: 9, topic: "القوى النووية", q: "تتميز القوة النووية القوية التي تربط وممسكة بالنيوكليونات داخل النواة بأنها:", opts: ["طويلة المدى وتعتمد على شحنة النيوكليون", "قصيرة المدى جداً، هي الأقوى في الطبيعة، ولا تعتمد على الشحنة", "قوة تنافر دائماً", "أضعف من قوة كولوم الكهربائية"], ans: 1, exp: "القوة النووية تجاذبية قوية جداً، قصيرة المدى، ولا تعتمد على الشحنة الكهربائية للنيوكليون (تؤثر بين p-p و n-n و p-n بالمقدار نفسه تقريباً)." }
];
var FLASHCARDS = [
{ id: "f1", ch: 1, cat: "قانون", front: "سعة المتسعة بوجود العازل الكهربائي", back: "C_k = k · C\nفي المفصولة: Q ثابتة، ΔV_k = ΔV/k، E_k = E/k.\nفي المتصلة: ΔV ثابت، Q_k = k·Q، E يبقى ثابتاً بثبوت البعد." },
{ id: "f2", ch: 1, cat: "علل وزاري", front: "علل: يقل مقدار المجال الكهربائي بين صفيحتي متسعة مشحونة ومفصولة عند إدخال مادة عازلة؟", back: "لتولد مجال كهربائي داخل العازل (E_d) يعاكس بالاتجاه المجال الأصلي (E) فيكون المجال المحصل E_k = E - E_d فيقل بنسبة ثابت العزل (E_k = E/k)." },
{ id: "f3", ch: 1, cat: "قانون", front: "الطاقة المختزنة في المجال الكهربائي للمتسعة", back: "PE = ½ Q · ΔV = ½ C (ΔV)² = ½ Q² / C\n(يجب تحويل السعة إلى الفاراد F لكي تُقاس الطاقة بالجول J)." },
{ id: "f4", ch: 2, cat: "قانون وزاري", front: "الطاقة المغناطيسية المختزنة في المحث (PE)", back: "PE = ½ L · I²\nملاحظة منهجية: تُختزن الطاقة المغناطيسية في المحث بوجود التيار المنساب فيه (لحظياً أو ثابتاً)، وليس شرطاً أن يكون التيار أعظمياً." },
{ id: "f5", ch: 2, cat: "قانون", front: "قانون فاراداي في الحث الكهرومغناطيسي", back: "ε_ind = -N · (ΔΦ_B / Δt)\nحيث Φ_B = B · A · cosθ (θ الزاوية بين متجه المساحة ومتجه كثافة الفيض)." },
{ id: "f6", ch: 2, cat: "تعريف وزاري", front: "ما المقصود بقانون لنز؟ وما فائدته العملية؟", back: "التيار المحتث في دائرة كهربائية مقفلة يمتلك اتجاهاً بحيث أن مجاله المغناطيسي المحتث يكون معاكسا بتأثيره للتغير في الفيض الذي ولّد هذا التيار. فائدته: تحديد اتجاه التيار المحتث ويُعد تطبيقاً لقانون حفظ الطاقة." },
{ id: "f7", ch: 3, cat: "قانون وزاري", front: "قوانين دائرة التيار المتناوب متوازية الربط (R-L-C)", back: "V_R = V_L = V_C = V_T\nI_T = √(I_R² + (I_C - I_L)²)\ntan φ = (I_C - I_L) / I_R\nPf = cos φ = I_R / I_T ، Z = V_T / I_T" },
{ id: "f8", ch: 3, cat: "قانون", front: "التردد الرنيني في دائرة التوالي R-L-C", back: "f_r = 1 / (2π √(L · C))   أو   ω_r = 1 / √(L · C)\nعند الرنين: X_L = X_C ، Z = R ، I أعظم ما يمكن ، φ = 0° ، Pf = 1." },
{ id: "f9", ch: 3, cat: "قانون", front: "عامل النوعية (Quality Factor Qf)", back: "Qf = ω_r / Δω = (1 / R) · √(L / C)\nيزداد عامل النوعية بنقصان المقاومة R فيصبح منحني الرنين حاداً وعالي الانتقائية." },
{ id: "f10", ch: 4, cat: "قانون", front: "أطوال الهوائيات في الإرسال والاستقبال", back: "الهوائي غير المؤرض (نصف موجة): L = λ / 2\nالهوائي المؤرض (ربع موجة): L = λ / 4\nحيث λ = c / f  و c = 3 × 10⁸ m/s." },
{ id: "f11", ch: 4, cat: "علل وزاري", front: "علل: يكون استلام الموجات الراديوية في أثناء النهار أقل مدى مما هو عليه في أثناء الليل؟", back: "بسبب انعكاس الموجات في النهار عن الطبقة السفلى (D-layer) من الأيونوسفير العالية التأين والتي تمتص الموجات، بينما تختفي طبقة D ليلاً فيتم الانعكاس عن الطبقة العليا (F-layer)." },
{ id: "f12", ch: 5, cat: "قانون وزاري", front: "قانون زاوية بروستر (الاستقطاب بالانعكاس)", back: "tan θ_p = n\nملاحظة منهجية: زاوية بروستر (θ_p) تُقاس بالدرجات (°) أو الراديان (rad)، وتكون الأشعة المنعكسة مستقطبة استقطاباً خطياً كلياً والزاوية بين الشعاع المنعكس والمنكسر 90°." },
{ id: "f13", ch: 5, cat: "قانون", front: "فاصلة الهدب في تجربة شقي يونك", back: "Δy = (λ · L) / d\nالبعد للمضيء ذي المرتبة m: y_m = m · λL / d\nالبعد للمظلم: y_m = (m + ½) · λL / d." },
{ id: "f14", ch: 5, cat: "قانون", front: "محزز الحيود (Diffraction Grating)", back: "ثابت المحزز d = W / N\nشرط الهدب المضيء: d · sinθ = m · λ" },
{ id: "f15", ch: 6, cat: "قانون وزاري", front: "طول موجة دي برولي المرافقة للجسيمات", back: "λ = h / (m · v)\nشرط التطبيق: يُطبق هذا القانون بالكتلة السكونية m في حالة السرعات غير النسبية (v ≪ c)." },
{ id: "f16", ch: 6, cat: "قانون", front: "المعادلة الكهروضوئية لآينشتاين", back: "KE_max = h·f - W = h·f - h·f₀ = ½ m v_max² = e · V_s\nإذا كان f < f₀ (أو λ > λ₀) لا تنبعث إلكترونات ضوئية مهما بلغت شدة الضوء." },
{ id: "f17", ch: 6, cat: "قانون", front: "النسبية الخاصة ومعامل لورنتز", back: "γ = 1 / √(1 - v²/c²)\nتمدد الزمن: t = γ · t₀\nتقلص الطول: L = L₀ / γ" },
{ id: "f18", ch: 7, cat: "مقارنة وزارية", front: "الانحياز الأمامي مقابل الانحياز العكسي في الثنائي pn", back: "الأمامي: تضيق منطقة الاستنزاف، يقل حاجز الجهد، تقل الممانعة، ينساب تيار كبير.\nالعكسي: تتسع منطقة الاستنزاف، يزداد حاجز الجهد، تزداد الممانعة، تيار قليل جداً يكاد يُهمل." },
{ id: "f19", ch: 7, cat: "قانون", front: "ربح التيار والفولتية والقدرة في الترانزستور (الباعث المشترك)", back: "α = I_C / I_E ، β = I_C / I_B\nربح الفولتية A_v = (I_C · R_out) / (I_B · R_in)\nربح القدرة G = β · A_v = β² · (R_out / R_in)" },
{ id: "f20", ch: 8, cat: "ملاحظة منهجية", front: "سلسلة بالمر في طيف ذرة الهيدروجين", back: "تنتج عند انتقال إلكترون ذرة الهيدروجين من المستويات العليا (n = 3, 4, 5...) إلى المستوى الثاني (n_f = 2).\nتقع خطوطها في المنطقة المرئية وتمتد بعض خطوطها ضمن المنطقة فوق البنفسجية." },
{ id: "f21", ch: 8, cat: "قانون", front: "أقصر طول موجي للأشعة السينية وتأثير كومبتن", back: "الأشعة السينية: λ_min = (h · c) / (e · V)\nتأثير كومبتن: Δλ = λ' - λ = (h / (m_e · c)) · (1 - cosθ)" },
{ id: "f22", ch: 9, cat: "قانون", front: "نصف القطر وحجم النواة", back: "R = r₀ · A^(1/3) حيث r₀ = 1.2 × 10⁻¹⁵ m = 1.2 fm\nV = (4/3) π R³ = (4/3) π r₀³ · A" },
{ id: "f23", ch: 9, cat: "قانون", front: "نقص الكتلة وطاقة الربط النووية", back: "Δm = Z · m_H + N · m_n - M\nE_b = Δm · c²  (أو بوحدة MeV نضرب Δm بوحدة u في 931.5 MeV/u)\nمعدل طاقة الربط لكل نيوكليون = E_b / A." }
];
var EINSTEIN_KB = [
{ keys: ["بروستر", "استقطاب", "زاويه بروستر", "زاوية بروستر"], title: "قانون زاوية بروستر (الفصل الخامس)", body: "تنص علاقة بروستر على أن: tan θ_p = n (أو n₂ / n₁). ملاحظة علمية دقيقة: معامل الانكسار n مجرد من الوحدات، أما زاوية بروستر θ_p فتُعبّر بالدرجات (°) أو بالراديان (rad)، وعندها يكون الشعاع المنعكس مستقطباً كلياً ومتعامداً (90°) مع الشعاع المنكسر.", link: "chapters/ch05.html" },
{ keys: ["دي برولي", "برولي", "موجة مادية", "موجه ماديه"], title: "قانون طول موجة دي برولي (الفصل السادس)", body: "طول الموجة المادية المرافقة لجسيم متحرك: λ = h / (m · v). شرط علمي مهم: تُطبق هذه الصيغة بالكتلة السكونية m في حالة السرعات غير النسبية فقط (v ≪ c).", link: "chapters/ch06.html" },
{ keys: ["بالمر", "سلسلة بالمر", "طيف الهيدروجين", "ليمان", "باشن"], title: "سلاسل طيف ذرة الهيدروجين وسلسلة بالمر (الفصل الثامن)", body: "تنتج سلسلة بالمر عند انتقال الإلكترون من المستويات العليا (n > 2) إلى المستوى الثاني (n_f = 2). تقع خطوط سلسلة بالمر في المنطقة المرئية وتمتد بعض خطوطها ضمن المنطقة فوق البنفسجية. أما ليمان (n_f=1) ففوق بنفسجية، وباشن وبراكيت وفوند تحت حمراء.", link: "chapters/ch08.html" },
{ keys: ["طاقة مغناطيسية", "طاقه مغناطيسيه", "المحث", "نصف li"], title: "الطاقة المغناطيسية المختزنة في المحث (الفصل الثاني)", body: "تُحسب بالعلاقة: PE = ½ L · I² (بالجول). الطاقة المغناطيسية تُختزن في المجال المغناطيسي للمحث بوجود التيار المنساب فيه، وليس شرطاً أن يكون التيار ثابتاً عند مقداره الأعظم فقط.", link: "chapters/ch02.html" },
{ keys: ["توازي", "تيار متناوب", "rlc توازي", "ربط التوازي"], title: "قوانين دائرة التيار المتناوب متوازية الربط R-L-C (الفصل الثالث)", body: "في ربط التوازي الفولتية ثابتة: V_R = V_L = V_C = V_T.\n• التيار الكلي: I_T = √(I_R² + (I_C - I_L)²)\n• زاوية فرق الطور: tan φ = (I_C - I_L) / I_R (إذا I_C > I_L خواص سعوية موجبة)\n• عامل القدرة: Pf = cos φ = I_R / I_T\n• الممانعة الكلية: Z = V_T / I_T.", link: "chapters/ch03.html" },
{ keys: ["رنين", "دائرة الرنين", "تردد رنيني", "توالي"], title: "مميزات دائرة الرنين المتوالية R-L-C (الفصل الثالث)", body: "يتحقق الرنين عندما X_L = X_C وعند التردد f_r = 1 / (2π√(LC)):\n1) الممانعة بأقل مقدار Z = R.\n2) التيار بأعظم مقدار I = V_T / R.\n3) زاوية فرق الطور φ = 0° وعامل القدرة Pf = 1.\n4) القدرة الحقيقية تساوي القدرة الظاهرية (P_real = P_app).", link: "labs/ch03-ac.html" },
{ keys: ["متسعة", "متسعه", "عازل", "فصل اول", "المتسعات"], title: "ملخص قوانين المتسعات والعوازل (الفصل الأول)", body: "• السعة: C = Q / ΔV ، وبوجود عازل: C_k = k · C.\n• متسعة مفصولة وأُدخل عازل: Q ثابتة، ΔV_k = ΔV/k، E_k = E/k.\n• متسعة متصلة بالمصدر وأُدخل عازل: ΔV ثابت، Q_k = k·Q، E ثابت.\n• الطاقة المختزنة: PE = ½ Q ΔV = ½ C (ΔV)².", link: "chapters/ch01.html" },
{ keys: ["فاراداي", "لنز", "فيض", "حث كهرومغناطيسي"], title: "قانون فاراداي وقانون لنز (الفصل الثاني)", body: "• الفيض المغناطيسي: Φ_B = B · A · cosθ (انتبه: θ هي الزاوية مع متجه المساحة العمودي على مستوى الملف!).\n• قانون فاراداي: ε_ind = -N · (ΔΦ_B / Δt).\n• القوة الدافعة الحركية للساق: ε_mot = v · B · L · sinθ.", link: "chapters/ch02.html" },
{ keys: ["يونك", "شقي يونك", "فاصلة الهدب", "هدب"], title: "تجربة شقي يونك وفاصلة الهدب (الفصل الخامس)", body: "فاصلة الهدب: Δy = (λ · L) / d.\nتزداد فاصلة الهدب بزيادة الطول الموجي λ أو زيادة بعد الشاشة L أو نقصان البعد بين الشقين d. وعند إجراء التجربة تحت الماء يقل الطول الموجي (λ_n = λ/n) فتقل فاصلة الهدب.", link: "labs/ch05-optics.html" },
{ keys: ["كهروضوئية", "كهروضوئيه", "دالة الشغل", "جهد القطع", "فوتون"], title: "الظاهرة الكهروضوئية ومعادلة آينشتاين (الفصل السادس)", body: "KE_max = h·f - W = e · V_s.\n• تعتمد KE_max وجهد القطع V_s خطياً على تردد الضوء الساقط المؤثر (f ≥ f₀) ودالة الشغل W، ولا يعتمدان على شدة الضوء.\n• يعتمد تيار الإشباع طردياً على شدة الضوء الساقط.", link: "labs/ch06-modern.html" },
{ keys: ["ثنائي", "استنزاف", "سيليكون", "ترانزستور", "شبه موصل"], title: "إلكترونيات الحالة الصلبة والثنائي pn (الفصل السابع)", body: "• في الانحياز الأمامي تضيق منطقة الاستنزاف ويقل حاجز الجهد (0.7V للسيليكون و0.3V للجرمانيوم) فينساب تيار كبير.\n• في الانحياز العكسي تتسع منطقة الاستنزاف ويزداد حاجز الجهد.\n• البلورة المطعمة (N أو P) تبقى متعادلة الشحنة كهربائياً!", link: "labs/ch07-solidstate.html" },
{ keys: ["ليزر", "توزيع معكوس", "انبعاث محفز", "كومبتن", "سينية"], title: "الأشعة السينية والليزر وتأثير كومبتن (الفصل الثامن)", body: "• أقصر طول موجي للأشعة السينية: λ_min = hc / (eV).\n• تأثير كومبتن: λ' - λ = (h / (m_e · c))(1 - cosθ).\n• شروط توليد الليزر: وسط فعال، ضخ مناسب لتحقيق التوزيع المعكوس، ومرنان بصري للتضخيم.", link: "chapters/ch08.html" },
{ keys: ["نووية", "نوويه", "طاقة الربط", "نقص الكتلة", "نصف القطر"], title: "الفيزياء النووية وطاقة الربط (الفصل التاسع)", body: "• شحنة النواة: q = +Z · e.\n• نصف قطر النواة: R = 1.2 × 10⁻¹⁵ · A^(1/3) m.\n• طاقة الربط النووية: E_b = (Z·m_H + N·m_n - M) × 931.5 MeV.\n• نواة الحديد ⁵⁶Fe تمتلك أعلى معدل طاقة ربط لكل نيوكليون (الأكثر استقراراً).", link: "labs/ch09-nuclear.html" },
{ keys: ["درجات", "تقسيم الدرجات", "توزيع الدرجات"], title: "درجات الفصول في الامتحان الوزاري", body: "تنويه أكاديمي دقيق: درجات الفصول في فيزياء السادس العلمي هي درجات «تقديرية» مستخلصة من تحليل الأدوار الامتحانية السابقة (2013 - 2026) وليست توزيعاً وزارياً ثابتاً جامداً؛ وبفضل الترك في الأسئلة يتجاوز مجموع الدرجات الكلي 140 درجة يجيب الطالب منها عن 100 درجة.", link: "library.html" },
{ keys: ["دورة", "اشتراك", "تسجيل", "2027", "ملازم"], title: "الاشتراك في الدورة الإلكترونية 2027 وطلب الملازم", body: "يمكنك التسجيل المباشر في الدورة الإلكترونية دفعة 2027 من صفحة الاشتراك الرسمية، أو معرفة أقرب مكتبة معتمدة لملازم الأستاذ مؤيد سليم الزيدي في جميع محافظات العراق.", link: "enroll.html" }
];
var DEFAULT_LEADERS = [
{ name: "أحمد حيدر الكناني", gov: "بغداد", pts: 980, badge: "وسام الـ 100" },
{ name: "زهراء علي الموسوي", gov: "النجف الأشرف", pts: 965, badge: "بطلة الأسبوع" },
{ name: "مصطفى عمر الجبوري", gov: "نينوى", pts: 950, badge: "نجم المحافظة" },
{ name: "فاطمة حسن التميمي", gov: "البصرة", pts: 940, badge: "متفوقة الدور" },
{ name: "عبد الله سرمد الدليمي", gov: "الأنبار", pts: 925, badge: "نجم الفيزياء" },
{ name: "نور الهدى محمد", gov: "كربلاء المقدسة", pts: 915, badge: "متفوقة الدور" },
{ name: "يوسف سامان كريم", gov: "أربيل", pts: 905, badge: "نجم المحافظة" },
{ name: "مريم قاسم الشمري", gov: "كركوك", pts: 895, badge: "بطلة القوانين" }
];
function getLiveSiteData() {
try {
if (sessionStorage.getItem("rp_admin_active") === "1") {
var d = localStorage.getItem("royal_physics_admin_draft_v1");
if (d) return JSON.parse(d);
}
var p = localStorage.getItem("royal_physics_published_cache_v1");
if (p) {
var parsed = JSON.parse(p);
if (parsed && parsed.data) return parsed.data;
}
} catch (e) {}
return window.__DEFAULT_SITE_DATA__ || {};
}
function applyAdminCustomizations() {
var sd = getLiveSiteData();
var pf = (sd && sd.platform) || {};
if (Array.isArray(pf.customQuestions)) {
pf.customQuestions.forEach(function (cq) {
if (cq && cq.q && !QUIZ_BANK.some(function (x) { return x.id === cq.id; })) {
QUIZ_BANK.unshift(cq);
}
});
}
if (Array.isArray(pf.customFlashcards)) {
pf.customFlashcards.forEach(function (cf) {
if (cf && cf.front && !FLASHCARDS.some(function (x) { return x.id === cf.id; })) {
FLASHCARDS.unshift(cf);
}
});
}
if (Array.isArray(pf.leaders) && pf.leaders.length) {
pf.leaders.forEach(function (ld) {
if (ld && ld.name && !DEFAULT_LEADERS.some(function (x) { return x.name === ld.name; })) {
DEFAULT_LEADERS.unshift(ld);
}
});
}
}
function loadState() {
applyAdminCustomizations();
try {
var raw = localStorage.getItem(STORE_KEY);
if (raw) {
var parsed = JSON.parse(raw);
if (parsed && typeof parsed === "object") return parsed;
}
} catch (e) {}
return {
profile: { name: "", gov: "بغداد" },
completedChapters: {},
completedMinisterial: {},
examHistory: [],
weakChapters: {},
backlogPlan: null,
flashcards: {},
leagueScore: 0,
leagueRuns: 0
};
}
function saveState(st) {
try {
localStorage.setItem(STORE_KEY, JSON.stringify(st));
if (window.__AWAEL_AUTH__ && typeof window.__AWAEL_AUTH__.syncProgress === "function") {
window.__AWAEL_AUTH__.syncProgress();
}
} catch (e) {}
}
function esc(str) {
return String(str == null ? "" : str)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function initPlatform() {
var root = document.getElementById("studentPlatformApp");
if (!root) return;
var state = loadState();
var tabs = [
{ id: "quiz", icon: "fa-clipboard-check", label: "اختبر نفسك" },
{ id: "backlog", icon: "fa-calendar-check", label: "معالج التراكمات" },
{ id: "einstein", icon: "fa-brain", label: "مساعد أينشتاين" },
{ id: "league", icon: "fa-trophy", label: "دوري الأوائل" },
{ id: "flashcards", icon: "fa-layer-group", label: "احفظ القوانين" },
{ id: "journey", icon: "fa-chart-line", label: "رحلتك نحو الـ 100" }
];
var activeTab = (location.hash || "#quiz").replace("#", "");
if (!tabs.some(function (t) { return t.id === activeTab; })) activeTab = "quiz";
root.innerHTML =
'<div id="spStudentAccountBanner" class="sp-account-banner"></div>' +
'<div class="sp-tabs" role="tablist" aria-label="أدوات المنصة التعليمية">' +
tabs.map(function (t) {
return '<button type="button" role="tab" class="sp-tab-btn' + (t.id === activeTab ? ' active' : '') + '" data-sp-tab="' + t.id + '">' +
'<i class="fas ' + t.icon + '"></i><span>' + t.label + '</span></button>';
}).join("") +
'</div>' +
'<div class="sp-panels">' +
'<section id="sp-panel-quiz" class="sp-panel" ' + (activeTab === "quiz" ? "" : "hidden") + '></section>' +
'<section id="sp-panel-backlog" class="sp-panel" ' + (activeTab === "backlog" ? "" : "hidden") + '></section>' +
'<section id="sp-panel-einstein" class="sp-panel" ' + (activeTab === "einstein" ? "" : "hidden") + '></section>' +
'<section id="sp-panel-league" class="sp-panel" ' + (activeTab === "league" ? "" : "hidden") + '></section>' +
'<section id="sp-panel-flashcards" class="sp-panel" ' + (activeTab === "flashcards" ? "" : "hidden") + '></section>' +
'<section id="sp-panel-journey" class="sp-panel" ' + (activeTab === "journey" ? "" : "hidden") + '></section>' +
'</div>';
function renderAccountBanner() {
var banner = document.getElementById("spStudentAccountBanner");
if (!banner) return;
var stu = window.__AWAEL_AUTH__ && window.__AWAEL_AUTH__.getActiveStudent ? window.__AWAEL_AUTH__.getActiveStudent() : null;
if (stu) {
banner.innerHTML =
'<div class="sp-acc-bar is-logged">' +
'<div class="sp-acc-info">' +
'<span class="sp-acc-ava">' + esc(stu.name.charAt(0)) + '</span>' +
'<div><strong>مرحباً يا ' + esc(stu.name) + ' 👋</strong><span>' + esc(stu.id) + ' • ' + esc(stu.gov) + ' • 🔥 ' + (stu.streak || 1) + ' يوم متتالي • ' + (stu.xp || 50) + ' XP</span></div>' +
'</div>' +
'<button type="button" class="btn-glass-holo sp-acc-btn" id="spOpenProfileBtn"><i class="fas fa-id-card"></i> بطاقتي ومؤقت التركيز</button>' +
'</div>';
var pb = document.getElementById("spOpenProfileBtn");
if (pb) pb.addEventListener("click", function () { window.__AWAEL_AUTH__.openModal(); });
} else {
banner.innerHTML =
'<div class="sp-acc-bar">' +
'<div class="sp-acc-info">' +
'<span class="sp-acc-ava guest"><i class="fas fa-user-graduate"></i></span>' +
'<div><strong>سجّل دخولك كطالب لحفظ تقدمك ونقاطك ومزامنتها بين أجهزتك</strong><span>احصل على بطاقة طالب بوابة أوائل العراق + مؤقت التركيز بومودورو + دفتر ملاحظاتك</span></div>' +
'</div>' +
'<button type="button" class="btn-quantum-pulse sp-acc-btn" id="spOpenLoginBtn"><i class="fas fa-sign-in-alt"></i> تسجيل دخول / حساب طالب</button>' +
'</div>';
var lb = document.getElementById("spOpenLoginBtn");
if (lb) lb.addEventListener("click", function () {
if (window.__AWAEL_AUTH__) window.__AWAEL_AUTH__.openModal("register");
});
}
}
renderAccountBanner();
window.addEventListener("awael:auth-changed", function () {
state = loadState();
renderAccountBanner();
renderLeague();
renderJourney();
});
function switchTab(id) {
if (!tabs.some(function (t) { return t.id === id; })) return;
activeTab = id;
root.querySelectorAll(".sp-tab-btn").forEach(function (b) {
b.classList.toggle("active", b.getAttribute("data-sp-tab") === id);
});
tabs.forEach(function (t) {
var p = document.getElementById("sp-panel-" + t.id);
if (p) p.hidden = t.id !== id;
});
if (id === "journey") renderJourney();
if (id === "league") renderLeague();
if (history.replaceState) history.replaceState(null, "", "#" + id);
}
root.querySelectorAll(".sp-tab-btn").forEach(function (b) {
b.addEventListener("click", function () {
switchTab(b.getAttribute("data-sp-tab"));
});
});
window.addEventListener("hashchange", function () {
var h = (location.hash || "").replace("#", "");
if (h) switchTab(h);
});
var quizTimer = null;
function renderQuizSetup() {
var panel = document.getElementById("sp-panel-quiz");
if (!panel) return;
if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
var lastScore = state.examHistory.length ? state.examHistory[0] : null;
panel.innerHTML =
'<div class="sp-card">' +
'<div class="sp-head-split">' +
'<div>' +
'<span class="sp-kicker"><i class="fas fa-bolt"></i> امتحانات إلكترونية وزارية (2013 - 2026)</span>' +
'<h2>اختبر نفسك في فيزياء السادس العلمي</h2>' +
'<p>اختر الفصل أو الامتحان الشامل، أجب ضمن المؤقت الزمني، واحصل فوراً على الدرجة والتفسير العلمي وتشخيص نقاط الضعف.</p>' +
'</div>' +
(lastScore ? '<div class="sp-stat-pill"><span>آخر نتيجة</span><strong>' + lastScore.pct + '%</strong><small>' + esc(lastScore.label) + '</small></div>' : '') +
'</div>' +
'<div class="sp-quiz-controls">' +
'<label class="sp-field"><span>اختر نطاق الامتحان</span>' +
'<select id="spQuizChapterSel">' +
'<option value="all">امتحان شامل (جميع الفصول التسعة — 9 أسئلة)</option>' +
CHAPTERS.map(function (c) {
return '<option value="' + c.id + '">' + esc(c.title) + ' (4 أسئلة مركزة)</option>';
}).join("") +
'</select>' +
'</label>' +
'<label class="sp-field"><span>الوقت المخصص</span>' +
'<select id="spQuizTimeSel">' +
'<option value="600">10 دقائق (قياسي)</option>' +
'<option value="300">5 دقائق (تحدي سرعة)</option>' +
'<option value="900">15 دقيقة (موسع)</option>' +
'</select>' +
'</label>' +
'<button type="button" class="btn-quantum-pulse sp-start-btn" id="spStartQuizBtn"><i class="fas fa-play"></i> ابدأ الامتحان الآن</button>' +
'</div>' +
'<div id="spQuizStage"></div>' +
'</div>';
document.getElementById("spStartQuizBtn").addEventListener("click", function () {
var chVal = document.getElementById("spQuizChapterSel").value;
var secs = parseInt(document.getElementById("spQuizTimeSel").value, 10) || 600;
startQuizSession(chVal, secs);
});
}
function startQuizSession(chVal, totalSecs) {
var stage = document.getElementById("spQuizStage");
if (!stage) return;
if (quizTimer) clearInterval(quizTimer);
var questions;
var label;
if (chVal === "all") {
label = "امتحان شامل (الفصول 1-9)";
questions = CHAPTERS.map(function (c) {
var pool = QUIZ_BANK.filter(function (q) { return q.ch === c.id; });
return pool[Math.floor(Math.random() * pool.length)];
}).filter(Boolean);
} else {
var cid = parseInt(chVal, 10);
var chObj = CHAPTERS.find(function (c) { return c.id === cid; }) || CHAPTERS[0];
label = chObj.title;
questions = QUIZ_BANK.filter(function (q) { return q.ch === cid; });
}
var remaining = totalSecs;
function fmtTime(s) {
var m = Math.floor(s / 60);
var r = s % 60;
return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
}
stage.innerHTML =
'<div class="sp-quiz-bar">' +
'<strong><i class="fas fa-book-open"></i> ' + esc(label) + ' (' + questions.length + ' أسئلة)</strong>' +
'<div class="sp-timer" id="spQuizTimer"><i class="fas fa-stopwatch"></i> <span>' + fmtTime(remaining) + '</span></div>' +
'</div>' +
'<form id="spQuizForm" class="sp-q-list">' +
questions.map(function (q, idx) {
return '<div class="sp-q-card" data-qid="' + q.id + '">' +
'<div class="sp-q-meta"><span>سؤال ' + (idx + 1) + '</span><span class="sp-q-topic">' + esc(q.topic) + '</span></div>' +
'<h3>' + esc(q.q) + '</h3>' +
'<div class="sp-opts">' +
q.opts.map(function (opt, oi) {
return '<label class="sp-opt">' +
'<input type="radio" name="q_' + q.id + '" value="' + oi + '">' +
'<span>' + esc(opt) + '</span>' +
'</label>';
}).join("") +
'</div>' +
'<div class="sp-q-explain" id="exp_' + q.id + '" hidden></div>' +
'</div>';
}).join("") +
'<div class="sp-quiz-submit-row">' +
'<button type="submit" class="btn-quantum-pulse"><i class="fas fa-check-double"></i> إنهاء الامتحان وعرض النتيجة</button>' +
'</div>' +
'</form>' +
'<div id="spQuizResultBox"></div>';
var timerEl = document.querySelector("#spQuizTimer span");
var submitted = false;
function gradeQuiz() {
if (submitted) return;
submitted = true;
if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
var correct = 0;
var missedTopics = [];
var missedChapters = {};
questions.forEach(function (q) {
var sel = stage.querySelector('input[name="q_' + q.id + '"]:checked');
var chosen = sel ? parseInt(sel.value, 10) : -1;
var card = stage.querySelector('.sp-q-card[data-qid="' + q.id + '"]');
var expEl = document.getElementById("exp_" + q.id);
card.querySelectorAll(".sp-opt").forEach(function (lbl, oi) {
var inp = lbl.querySelector("input");
if (inp) inp.disabled = true;
if (oi === q.ans) lbl.classList.add("is-correct");
else if (oi === chosen && chosen !== q.ans) lbl.classList.add("is-wrong");
});
if (chosen === q.ans) {
correct++;
} else {
missedTopics.push({ ch: q.ch, topic: q.topic });
missedChapters[q.ch] = (missedChapters[q.ch] || 0) + 1;
state.weakChapters[q.ch] = (state.weakChapters[q.ch] || 0) + 1;
}
if (expEl) {
expEl.hidden = false;
expEl.innerHTML = (chosen === q.ans ? "✅ إجابة صحيحة — " : "❌ الإجابة الصحيحة: «" + esc(q.opts[q.ans]) + "» — ") + esc(q.exp);
}
});
var pct = Math.round((correct / questions.length) * 100);
state.examHistory.unshift({
label: label,
score: correct,
total: questions.length,
pct: pct,
date: new Date().toLocaleDateString("ar-IQ")
});
state.examHistory = state.examHistory.slice(0, 15);
if (pct === 100 && chVal !== "all") {
state.weakChapters[parseInt(chVal, 10)] = 0;
}
saveState(state);
var resBox = document.getElementById("spQuizResultBox");
var weakHtml = "";
if (missedTopics.length === 0) {
weakHtml = '<div class="sp-weak-ok"><i class="fas fa-crown"></i> أداء بطولي كامل (100%)! لا توجد نقاط ضعف في هذا الامتحان.</div>';
} else {
var weakLinks = Object.keys(missedChapters).map(function (cid) {
var cObj = CHAPTERS.find(function (x) { return x.id === parseInt(cid, 10); });
if (!cObj) return "";
return '<div class="sp-weak-item">' +
'<strong>' + esc(cObj.title) + '</strong>' +
'<div class="sp-weak-actions">' +
'<a href="' + cObj.playlist + '" target="_blank" rel="noopener noreferrer"><i class="fab fa-youtube"></i> مشاهدة المحاضرات</a>' +
'<a href="' + cObj.page + '"><i class="fas fa-book"></i> مراجعة القوانين</a>' +
'<a href="' + cObj.lab + '"><i class="fas fa-flask"></i> تجربة المعمل</a>' +
'</div>' +
'</div>';
}).join("");
weakHtml =
'<div class="sp-weak-alert">' +
'<h4><i class="fas fa-stethoscope"></i> تشخيص نقاط الضعف والمواضيع المقترحة للمراجعة:</h4>' +
'<ul>' + missedTopics.map(function (m) { return '<li>الفصل ' + m.ch + ': <strong>' + esc(m.topic) + '</strong></li>'; }).join("") + '</ul>' +
'<div class="sp-weak-grid">' + weakLinks + '</div>' +
'</div>';
}
resBox.innerHTML =
'<div class="sp-result-banner">' +
'<div class="sp-score-circle"><strong>' + pct + '%</strong><span>' + correct + ' / ' + questions.length + '</span></div>' +
'<div class="sp-score-text">' +
'<h3>' + (pct >= 90 ? "ممتاز! مستوى أوائل العراق 🇮🇶" : pct >= 70 ? "جيد جداً — قريب من الـ 100" : "تحتاج مراجعة مركزة للنقاط أدناه") + '</h3>' +
'<p>حُفظت نتيجتك في سجل المتابعة الدراسي مع تحديد المواضيع التي تحتاج إلى مراجعة.</p>' +
'</div>' +
'</div>' + weakHtml;
resBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
quizTimer = setInterval(function () {
remaining--;
if (timerEl) timerEl.textContent = fmtTime(Math.max(0, remaining));
if (remaining <= 0) gradeQuiz();
}, 1000);
document.getElementById("spQuizForm").addEventListener("submit", function (ev) {
ev.preventDefault();
gradeQuiz();
});
}
function renderBacklog() {
var panel = document.getElementById("sp-panel-backlog");
if (!panel) return;
panel.innerHTML =
'<div class="sp-card">' +
'<span class="sp-kicker"><i class="fas fa-calendar-alt"></i> تنظيم المحاضرات المتأخرة</span>' +
'<h2>معالج التراكمات الدراسي</h2>' +
'<p>حدد الفصول أو عدد المحاضرات المتراكمة لديك وساعات دراستك اليومية للفيزياء، وسيرتب لك الموقع جدولاً يومياً قابلاً للتتبع.</p>' +
'<div class="sp-backlog-grid">' +
CHAPTERS.map(function (c) {
return '<label class="sp-ch-check">' +
'<input type="checkbox" class="sp-bl-chk" value="' + c.id + '" data-lecs="' + c.lectures + '"' + (c.id <= 2 ? ' checked' : '') + '>' +
'<div><strong>' + esc(c.title) + '</strong><small>' + c.lectures + ' محاضرة • ' + esc(c.weight) + '</small></div>' +
'</label>';
}).join("") +
'</div>' +
'<div class="sp-quiz-controls" style="margin-top:16px">' +
'<label class="sp-field"><span>ساعات دراسة الفيزياء يومياً</span>' +
'<select id="spBlHours">' +
'<option value="2">ساعتان يومياً (محاضرة + مراجعة)</option>' +
'<option value="3" selected>3 ساعات يومياً (محاضرتان + وزاريات)</option>' +
'<option value="4.5">4.5 ساعات يومياً (معسكر مكثف — 3 محاضرات)</option>' +
'<option value="6">6 ساعات يومياً (طوارئ ما قبل الامتحان — 4 محاضرات)</option>' +
'</select>' +
'</label>' +
'<label class="sp-field"><span>عدد المحاضرات المتراكمة فقط (اختياري)</span>' +
'<input type="number" id="spBlCustomLecs" min="1" max="140" placeholder="اتركه فارغاً لحساب كامل الفصول المحددة">' +
'</label>' +
'<button type="button" class="btn-quantum-pulse sp-start-btn" id="spGenPlanBtn"><i class="fas fa-magic"></i> توليد جدول المعالجة</button>' +
'</div>' +
'<div id="spBacklogOutput"></div>' +
'</div>';
function renderPlanView() {
var out = document.getElementById("spBacklogOutput");
if (!out) return;
var plan = state.backlogPlan;
if (!plan || !Array.isArray(plan.days) || !plan.days.length) {
out.innerHTML = "";
return;
}
var doneCount = plan.days.filter(function (d) { return d.done; }).length;
var pct = Math.round((doneCount / plan.days.length) * 100);
out.innerHTML =
'<div class="sp-plan-summary">' +
'<div><strong>خطة إنهاء ' + plan.totalLectures + ' محاضرة خلال ' + plan.days.length + ' يوماً</strong>' +
'<span>نسبة إنجاز الجدول: ' + pct + '% (' + doneCount + ' من ' + plan.days.length + ' أيام)</span></div>' +
'<div class="sp-prog-bar"><span style="width:' + pct + '%"></span></div>' +
'</div>' +
'<div class="sp-days-list">' +
plan.days.map(function (d, idx) {
return '<div class="sp-day-card' + (d.done ? ' is-done' : '') + '">' +
'<label class="sp-day-chk">' +
'<input type="checkbox" data-day-idx="' + idx + '"' + (d.done ? ' checked' : '') + '>' +
'<strong>اليوم ' + (idx + 1) + ' (' + esc(d.dateLabel) + ')</strong>' +
'</label>' +
'<p>' + esc(d.task) + '</p>' +
'<div class="sp-day-links">' +
'<a href="' + d.playlist + '" target="_blank" rel="noopener noreferrer"><i class="fab fa-youtube"></i> فتح قائمة الفصل</a>' +
'<a href="#quiz" data-jump-quiz="1"><i class="fas fa-clipboard-check"></i> اختبر نفسك</a>' +
'</div>' +
'</div>';
}).join("") +
'</div>';
out.querySelectorAll("input[data-day-idx]").forEach(function (inp) {
inp.addEventListener("change", function () {
var i = parseInt(inp.getAttribute("data-day-idx"), 10);
if (state.backlogPlan && state.backlogPlan.days[i]) {
state.backlogPlan.days[i].done = inp.checked;
saveState(state);
renderPlanView();
}
});
});
out.querySelectorAll("[data-jump-quiz]").forEach(function (a) {
a.addEventListener("click", function (e) {
e.preventDefault();
switchTab("quiz");
});
});
}
document.getElementById("spGenPlanBtn").addEventListener("click", function () {
var selectedIds = Array.from(panel.querySelectorAll(".sp-bl-chk:checked")).map(function (c) { return parseInt(c.value, 10); });
if (!selectedIds.length) selectedIds = [1];
var selectedChs = CHAPTERS.filter(function (c) { return selectedIds.indexOf(c.id) !== -1; });
var hours = parseFloat(document.getElementById("spBlHours").value) || 3;
var lecsPerDay = Math.max(1, Math.round(hours / 1.5));
var customTotal = parseInt(document.getElementById("spBlCustomLecs").value, 10);
var queue = [];
if (customTotal && customTotal > 0) {
for (var k = 0; k < customTotal; k++) {
var chRef = selectedChs[k % selectedChs.length];
queue.push({ ch: chRef, lecNo: k + 1 });
}
} else {
selectedChs.forEach(function (ch) {
for (var l = 1; l <= ch.lectures; l++) {
queue.push({ ch: ch, lecNo: l });
}
});
}
var days = [];
var now = new Date();
for (var i = 0; i < queue.length; i += lecsPerDay) {
var slice = queue.slice(i, i + lecsPerDay);
var dDate = new Date(now.getTime() + days.length * 86400000);
var firstCh = slice[0].ch;
var lastItem = slice[slice.length - 1];
var desc = firstCh.id === lastItem.ch.id
? firstCh.title + " — دراسة المحاضرات (" + slice[0].lecNo + " إلى " + lastItem.lecNo + ") + حل 5 أسئلة وزارية وتثبيت القوانين."
: "إنهاء محاضرات " + firstCh.title + " والبدء بـ " + lastItem.ch.title + " + مراجعة القوانين.";
days.push({
dateLabel: dDate.toLocaleDateString("ar-IQ", { weekday: "short", month: "short", day: "numeric" }),
task: desc,
playlist: firstCh.playlist,
done: false
});
}
state.backlogPlan = { totalLectures: queue.length, days: days };
saveState(state);
renderPlanView();
});
renderPlanView();
}
function renderEinstein() {
var panel = document.getElementById("sp-panel-einstein");
if (!panel) return;
var quickChips = [
"متسعة سعتها 10 uf وفرق جهدها 12 V احسب الشحنة والطاقة",
"دائرة تيار متناوب R=30 و XL=80 و XC=40 والفولتية 100 V",
"تجربة يونك الطول الموجي 600 nm والبعد بين الشقين 0.3 mm وبعد الشاشة 1.5 m",
"قوانين ربط التوازي RLC",
"علل يتوهج مصباح النيون لحظة فتح المفتاح",
"شرط قانون دي برولي",
"سلسلة بالمر",
"زاوية بروستر",
"طاقة الربط النووية",
"الثوابت وتحويل الوحدات"
];
panel.innerHTML =
'<div class="sp-card">' +
'<span class="sp-kicker"><i class="fas fa-atom"></i> حل المسائل الرياضية بالخطوات وشرح مواضيع الفصول التسعة</span>' +
'<h2>اسأل في مادة الفيزياء (أينشتاين)</h2>' +
'<p>اكتب سؤالك الوزاري (قانون، تعليل، مقارنة، نشاط) أو اكتب المسألة الفيزيائية بالأرقام لعرض خطوات الحل والقوانين المعتمدة.</p>' +
'<div class="sp-chip-row">' +
quickChips.map(function (c) {
return '<button type="button" class="sp-chip" data-ein-q="' + esc(c) + '">' + esc(c) + '</button>';
}).join("") +
'</div>' +
'<div class="sp-chat-box" id="spEinsteinLog">' +
'<div class="sp-msg bot"><strong>المساعد العلمي:</strong> مرحباً بك؛ يمكنك طرح أي سؤال أو تعليل وزاري أو كتابة أي مسألة رياضية بالأرقام في الفصول التسعة لفيزياء السادس العلمي، أو الاختيار من الأمثلة أعلاه.</div>' +
'</div>' +
'<form id="spEinsteinForm" class="sp-chat-form">' +
'<input type="text" id="spEinsteinInput" placeholder="اسأل أي سؤال أو اكتب مسألة بالأرقام... مثال: ملف عدد لفاته 50 وتغير الفيض 0.2 Wb خلال 0.1 s" required>' +
'<button type="submit" class="btn-quantum-pulse"><i class="fas fa-paper-plane"></i> اسأل أينشتاين</button>' +
'</form>' +
'<div class="sp-converter-box">' +
'<h3><i class="fas fa-calculator"></i> حاسبة تحويل الوحدات الوزارية الفورية</h3>' +
'<div class="sp-conv-grid">' +
'<label class="sp-field"><span>القيمة الرقمية</span><input type="number" id="spConvVal" value="12" step="any"></label>' +
'<label class="sp-field"><span>التحويل المطلوب في المسائل</span>' +
'<select id="spConvType">' +
'<option value="uf_f">مايكروفاراد / مايكروكولوم (µ) ← النظام الدولي (×10⁻⁶)</option>' +
'<option value="pf_f">بيكوفاراد (pF) ← فاراد (×10⁻¹²)</option>' +
'<option value="nm_m">نانومتر (nm) ← متر (×10⁻⁹)</option>' +
'<option value="cm2_m2">سنتيمتر مربع (cm²) ← متر مربع (×10⁻⁴)</option>' +
'<option value="mm_m">مليمتر / ملي هنري (mm / mH) ← النظام الدولي (×10⁻³)</option>' +
'<option value="ev_j">إلكترون فولت (eV) ← جول J (×1.6×10⁻¹⁹)</option>' +
'<option value="j_ev">جول (J) ← إلكترون فولت eV (÷1.6×10⁻¹⁹)</option>' +
'<option value="u_mev">وحدة كتلة ذرية (u) ← طاقة MeV (×931.5)</option>' +
'</select>' +
'</label>' +
'<div class="sp-conv-result" id="spConvOut">= 1.2 × 10^-5 (SI)</div>' +
'</div>' +
'</div>' +
'</div>';
var log = document.getElementById("spEinsteinLog");
var inp = document.getElementById("spEinsteinInput");
function answerQuery(qText) {
var clean = String(qText || "").trim();
if (!clean) return;
var userDiv = document.createElement("div");
userDiv.className = "sp-msg user";
userDiv.innerHTML = "<strong>أنت:</strong> " + esc(clean);
log.appendChild(userDiv);
log.scrollTop = log.scrollHeight;
if (window.__AWAEL_EINSTEIN__ && typeof window.__AWAEL_EINSTEIN__.answer === "function") {
window.__AWAEL_EINSTEIN__.answer(clean).then(function (ans) {
if (!ans) return;
var botDiv = document.createElement("div");
botDiv.className = "sp-msg bot";
botDiv.innerHTML =
'<span class="sp-ein-badge">' + esc(ans.badge || "منهج السادس العلمي") + '</span>' +
'<strong>المساعد العلمي — ' + esc(ans.title) + ':</strong>' +
'<p style="white-space:pre-line;margin:8px 0">' + esc(ans.body) + '</p>' +
(ans.link ? '<a class="sp-inline-link" href="' + esc(ans.link) + '"><i class="fas fa-arrow-left"></i> ' + esc(ans.linkLabel || "افتح صفحة الشرح") + '</a>' : '');
log.appendChild(botDiv);
log.scrollTop = log.scrollHeight;
});
return;
}
var botFallback = document.createElement("div");
botFallback.className = "sp-msg bot";
botFallback.innerHTML = "<strong>المساعد العلمي:</strong> يرجى تحديث الصفحة لإعادة تحميل المراجع العلمية.";
log.appendChild(botFallback);
}
panel.querySelectorAll("[data-ein-q]").forEach(function (b) {
b.addEventListener("click", function () {
answerQuery(b.getAttribute("data-ein-q"));
});
});
document.getElementById("spEinsteinForm").addEventListener("submit", function (ev) {
ev.preventDefault();
answerQuery(inp.value);
inp.value = "";
});
var cVal = document.getElementById("spConvVal");
var cType = document.getElementById("spConvType");
var cOut = document.getElementById("spConvOut");
function updateConv() {
var v = parseFloat(cVal.value);
if (isNaN(v)) { cOut.textContent = "أدخل رقماً"; return; }
var map = {
uf_f: [v * 1e-6, "في النظام الدولي (F أو C)"],
pf_f: [v * 1e-12, "F"],
nm_m: [v * 1e-9, "m"],
cm2_m2: [v * 1e-4, "m²"],
mm_m: [v * 1e-3, "m أو H"],
ev_j: [v * 1.6e-19, "J"],
j_ev: [v / 1.6e-19, "eV"],
u_mev: [v * 931.5, "MeV"]
};
var r = map[cType.value] || [v, ""];
var s = Math.abs(r[0]) >= 0.001 && Math.abs(r[0]) < 1e5 ? Number(r[0].toPrecision(5)).toString() : r[0].toExponential(3).replace("e+", " × 10^").replace("e", " × 10^");
cOut.textContent = "= " + s + " " + r[1];
}
cVal.addEventListener("input", updateConv);
cType.addEventListener("change", updateConv);
updateConv();
}
function renderLeague() {
var panel = document.getElementById("sp-panel-league");
if (!panel) return;
var allLeaders = DEFAULT_LEADERS.slice();
if (state.profile.name && state.leagueScore > 0) {
allLeaders.push({
name: state.profile.name + " (أنت)",
gov: state.profile.gov || "بغداد",
pts: state.leagueScore,
badge: state.leagueScore >= 950 ? "وسام الـ 100" : "متنافس الدوري",
isMe: true
});
}
allLeaders.sort(function (a, b) { return b.pts - a.pts; });
var govTotals = {};
allLeaders.forEach(function (l) { govTotals[l.gov] = (govTotals[l.gov] || 0) + l.pts; });
var topGovs = Object.keys(govTotals).map(function (g) { return { gov: g, pts: govTotals[g] }; })
.sort(function (a, b) { return b.pts - a.pts; }).slice(0, 6);
panel.innerHTML =
'<div class="sp-card">' +
'<div class="sp-head-split">' +
'<div>' +
'<span class="sp-kicker"><i class="fas fa-medal"></i> منافسة أسبوعية بين أبطال المحافظات العراقية</span>' +
'<h2>دوري الأوائل الأسبوعي 🏆</h2>' +
'<p>سجّل اسمك ومحافظتك وخض التحدي الأسبوعي السريع (5 أسئلة وزارية بوقت قياسي) لرفع رصيدك ورصيد محافظتك في لوحة الشرف!</p>' +
'</div>' +
'<div class="sp-stat-pill"><span>رصيدك الحالي</span><strong>' + (state.leagueScore || 0) + ' نقطة</strong><small>' + esc(state.profile.gov || "بغداد") + '</small></div>' +
'</div>' +
'<div class="sp-quiz-controls">' +
'<label class="sp-field"><span>اسم الطالب الثلاثي</span>' +
'<input type="text" id="spLeagueName" value="' + esc(state.profile.name) + '" placeholder="مثال: علي حسين الزيدي">' +
'</label>' +
'<label class="sp-field"><span>المحافظة</span>' +
'<select id="spLeagueGov">' +
GOVERNORATES.map(function (g) {
return '<option value="' + esc(g) + '"' + (state.profile.gov === g ? ' selected' : '') + '>' + esc(g) + '</option>';
}).join("") +
'</select>' +
'</label>' +
'<button type="button" class="btn-quantum-pulse sp-start-btn" id="spStartLeagueBtn"><i class="fas fa-bolt"></i> خوض تحدي الأسبوع (5 أسئلة)</button>' +
'</div>' +
'<div id="spLeagueArena"></div>' +
'<div class="sp-league-cols">' +
'<div class="sp-board-box">' +
'<h3><i class="fas fa-crown"></i> لوحة المتصدرين الأسبوعية</h3>' +
'<div class="sp-leader-list">' +
allLeaders.slice(0, 9).map(function (l, i) {
return '<div class="sp-leader-row' + (l.isMe ? ' is-me' : '') + '">' +
'<span class="sp-rank">#' + (i + 1) + '</span>' +
'<div class="sp-leader-info"><strong>' + esc(l.name) + '</strong><small>' + esc(l.gov) + ' • ' + esc(l.badge) + '</small></div>' +
'<strong class="sp-pts">' + l.pts + ' نقطة</strong>' +
'</div>';
}).join("") +
'</div>' +
'</div>' +
'<div class="sp-board-box">' +
'<h3><i class="fas fa-map-marked-alt"></i> ترتيب المحافظات المتنافسة</h3>' +
'<div class="sp-gov-bars">' +
topGovs.map(function (g, idx) {
var w = Math.min(100, Math.round((g.pts / topGovs[0].pts) * 100));
return '<div class="sp-gov-row">' +
'<div class="sp-gov-lbl"><strong>' + (idx + 1) + '. ' + esc(g.gov) + '</strong><span>' + g.pts + ' نقطة</span></div>' +
'<div class="sp-prog-bar"><span style="width:' + w + '%"></span></div>' +
'</div>';
}).join("") +
'</div>' +
'<div class="sp-awards-note"><i class="fas fa-gift"></i> الأوسمة المتاحة: <strong>وسام الـ 100</strong> • <strong>بطل الأسبوع</strong> • <strong>نجم المحافظة</strong></div>' +
'</div>' +
'</div>' +
'</div>';
document.getElementById("spStartLeagueBtn").addEventListener("click", function () {
var nm = document.getElementById("spLeagueName").value.trim() || "طالب أوائل العراق";
var gv = document.getElementById("spLeagueGov").value;
state.profile.name = nm;
state.profile.gov = gv;
saveState(state);
var arena = document.getElementById("spLeagueArena");
var picked = QUIZ_BANK.slice().sort(function () { return 0.5 - Math.random(); }).slice(0, 5);
var startTs = Date.now();
arena.innerHTML =
'<form id="spLeagueForm" class="sp-q-list" style="margin:18px 0">' +
picked.map(function (q, i) {
return '<div class="sp-q-card">' +
'<div class="sp-q-meta"><span>تحدي #' + (i + 1) + '</span><span class="sp-q-topic">' + esc(q.topic) + '</span></div>' +
'<h3>' + esc(q.q) + '</h3>' +
'<div class="sp-opts">' +
q.opts.map(function (opt, oi) {
return '<label class="sp-opt"><input type="radio" name="lg_' + q.id + '" value="' + oi + '" required><span>' + esc(opt) + '</span></label>';
}).join("") +
'</div>' +
'</div>';
}).join("") +
'<button type="submit" class="btn-quantum-pulse"><i class="fas fa-flag-checkered"></i> احتساب نقاط التحدي</button>' +
'</form>';
document.getElementById("spLeagueForm").addEventListener("submit", function (ev) {
ev.preventDefault();
var right = 0;
picked.forEach(function (q) {
var s = arena.querySelector('input[name="lg_' + q.id + '"]:checked');
if (s && parseInt(s.value, 10) === q.ans) right++;
});
var elapsedSec = Math.max(5, Math.round((Date.now() - startTs) / 1000));
var speedBonus = Math.max(0, 100 - elapsedSec);
var score = right * 180 + (right > 0 ? speedBonus : 0);
state.leagueRuns = (state.leagueRuns || 0) + 1;
if (score > (state.leagueScore || 0)) state.leagueScore = score;
saveState(state);
renderLeague();
});
});
}
var fcChapter = "all";
var fcIndex = 0;
function renderFlashcards() {
var panel = document.getElementById("sp-panel-flashcards");
if (!panel) return;
var nowDay = Math.floor(Date.now() / 86400000);
var filtered = FLASHCARDS.filter(function (f) {
if (fcChapter === "due") {
var meta = state.flashcards[f.id];
return !meta || meta.dueDay <= nowDay;
}
return fcChapter === "all" || f.ch === parseInt(fcChapter, 10);
});
if (!filtered.length) filtered = FLASHCARDS;
if (fcIndex >= filtered.length) fcIndex = 0;
var card = filtered[fcIndex];
var masteredCount = Object.keys(state.flashcards).filter(function (k) { return state.flashcards[k] && state.flashcards[k].level >= 2; }).length;
var dueCount = FLASHCARDS.filter(function (f) { var m = state.flashcards[f.id]; return !m || m.dueDay <= nowDay; }).length;
panel.innerHTML =
'<div class="sp-card">' +
'<div class="sp-head-split">' +
'<div>' +
'<span class="sp-kicker"><i class="fas fa-sync-alt"></i> مراجعة مركزة للقوانين والتعاليل الوزارية</span>' +
'<h2>بطاقات حفظ قوانين الفيزياء</h2>' +
'<p>اضغط على البطاقة لقلبها ومشاهدة القانون أو الجواب الوزاري النموذجي، ثم حدّد مستوى حفظك لترتيب أولوية مراجعتها.</p>' +
'</div>' +
'<div class="sp-stat-pill"><span>بطاقات متقنة</span><strong>' + masteredCount + ' / ' + FLASHCARDS.length + '</strong><small>مستحقة اليوم: ' + dueCount + '</small></div>' +
'</div>' +
'<div class="sp-fc-toolbar">' +
'<select id="spFcFilter">' +
'<option value="all"' + (fcChapter === "all" ? ' selected' : '') + '>جميع البطاقات (' + FLASHCARDS.length + ')</option>' +
'<option value="due"' + (fcChapter === "due" ? ' selected' : '') + '>المستحقة للمراجعة اليوم (' + dueCount + ')</option>' +
CHAPTERS.map(function (c) {
return '<option value="' + c.id + '"' + (String(c.id) === String(fcChapter) ? ' selected' : '') + '>' + esc(c.title) + '</option>';
}).join("") +
'</select>' +
'<span class="sp-fc-counter">بطاقة ' + (fcIndex + 1) + ' من ' + filtered.length + '</span>' +
'</div>' +
'<div class="sp-flashcard" id="spFlashCardBox" tabindex="0" role="button" aria-label="اقلب البطاقة">' +
'<div class="sp-fc-inner">' +
'<div class="sp-fc-face sp-fc-front">' +
'<span class="sp-fc-badge">الفصل ' + card.ch + ' • ' + esc(card.cat) + '</span>' +
'<h3>' + esc(card.front) + '</h3>' +
'<small><i class="fas fa-hand-pointer"></i> اضغط لإظهار القانون / الجواب النموذجي</small>' +
'</div>' +
'<div class="sp-fc-face sp-fc-back">' +
'<span class="sp-fc-badge">الجواب العلمي المعتمد ✅</span>' +
'<p style="white-space:pre-line">' + esc(card.back) + '</p>' +
'</div>' +
'</div>' +
'</div>' +
'<div class="sp-fc-actions">' +
'<button type="button" class="sp-sr-btn hard" data-sr-days="0" data-sr-lvl="0">🔴 صعب (إعادة اليوم)</button>' +
'<button type="button" class="sp-sr-btn mid" data-sr-days="1" data-sr-lvl="1">🟡 متوسط (مراجعة غداً)</button>' +
'<button type="button" class="sp-sr-btn easy" data-sr-days="4" data-sr-lvl="2">🟢 متقن (بعد 4 أيام)</button>' +
'</div>' +
'<div class="sp-fc-nav">' +
'<button type="button" class="btn-glass-holo" id="spFcPrev"><i class="fas fa-chevron-right"></i> السابقة</button>' +
'<button type="button" class="btn-glass-holo" id="spFcNext">التالية <i class="fas fa-chevron-left"></i></button>' +
'</div>' +
'</div>';
var box = document.getElementById("spFlashCardBox");
box.addEventListener("click", function () { box.classList.toggle("is-flipped"); });
box.addEventListener("keydown", function (e) {
if (e.key === "Enter" || e.key === " ") { e.preventDefault(); box.classList.toggle("is-flipped"); }
});
document.getElementById("spFcFilter").addEventListener("change", function (e) {
fcChapter = e.target.value;
fcIndex = 0;
renderFlashcards();
});
document.getElementById("spFcPrev").addEventListener("click", function () {
fcIndex = (fcIndex - 1 + filtered.length) % filtered.length;
renderFlashcards();
});
document.getElementById("spFcNext").addEventListener("click", function () {
fcIndex = (fcIndex + 1) % filtered.length;
renderFlashcards();
});
panel.querySelectorAll("[data-sr-days]").forEach(function (btn) {
btn.addEventListener("click", function () {
var days = parseInt(btn.getAttribute("data-sr-days"), 10) || 0;
var lvl = parseInt(btn.getAttribute("data-sr-lvl"), 10) || 0;
state.flashcards[card.id] = { level: lvl, dueDay: nowDay + days };
saveState(state);
fcIndex = (fcIndex + 1) % filtered.length;
renderFlashcards();
});
});
}
function renderJourney() {
var panel = document.getElementById("sp-panel-journey");
if (!panel) return;
var chDone = CHAPTERS.filter(function (c) { return !!state.completedChapters[c.id]; }).length;
var minDone = CHAPTERS.filter(function (c) { return !!state.completedMinisterial[c.id]; }).length;
var overallPct = Math.round(((chDone + minDone) / (CHAPTERS.length * 2)) * 100);
var avgExam = state.examHistory.length
? Math.round(state.examHistory.reduce(function (acc, x) { return acc + x.pct; }, 0) / state.examHistory.length)
: 0;
var masteredCards = Object.keys(state.flashcards).filter(function (k) { return state.flashcards[k] && state.flashcards[k].level >= 2; }).length;
panel.innerHTML =
'<div class="sp-card">' +
'<div class="sp-head-split">' +
'<div>' +
'<span class="sp-kicker"><i class="fas fa-user-graduate"></i> سجل متابعة المحاضرات والوزاريات</span>' +
'<h2>رحلتك نحو الـ 100 في الفيزياء 🎯</h2>' +
'<p>تابع نسبة إكمالك للمحاضرات والوزاريات (2013 - 2026) في الفصول التسعة، وسجل نتائج امتحاناتك أولاً بأول.</p>' +
'</div>' +
'<div class="sp-stat-pill"><span>إنجاز المنهج</span><strong>' + overallPct + '%</strong><small>' + chDone + '/9 محاضرات • ' + minDone + '/9 وزاريات</small></div>' +
'</div>' +
'<div class="sp-journey-kpis">' +
'<div class="sp-kpi-box"><strong>' + overallPct + '%</strong><span>نسبة إتمام المنهج</span></div>' +
'<div class="sp-kpi-box"><strong>' + (state.examHistory.length ? avgExam + '%' : '—') + '</strong><span>معدل الامتحانات (' + state.examHistory.length + ')</span></div>' +
'<div class="sp-kpi-box"><strong>' + masteredCards + ' / ' + FLASHCARDS.length + '</strong><span>قوانين متقنة</span></div>' +
'<div class="sp-kpi-box"><strong>' + (state.leagueScore || 0) + '</strong><span>نقاط دوري الأوائل</span></div>' +
'</div>' +
'<div class="sp-prog-bar sp-prog-lg"><span style="width:' + overallPct + '%"></span></div>' +
'<h3 style="margin:20px 0 12px"><i class="fas fa-tasks"></i> متابعة إكمال الفصول التسعة</h3>' +
'<div class="sp-journey-chapters">' +
CHAPTERS.map(function (c) {
var isLec = !!state.completedChapters[c.id];
var isMin = !!state.completedMinisterial[c.id];
var isWeak = (state.weakChapters[c.id] || 0) > 0;
return '<div class="sp-j-row">' +
'<div class="sp-j-title">' +
'<strong>' + esc(c.title) + '</strong>' +
'<small>' + esc(c.weight) + (isWeak ? ' • <span class="sp-weak-tag">يحتاج مراجعة</span>' : '') + '</small>' +
'</div>' +
'<div class="sp-j-checks">' +
'<label><input type="checkbox" data-j-lec="' + c.id + '"' + (isLec ? ' checked' : '') + '> المحاضرات (' + c.lectures + ')</label>' +
'<label><input type="checkbox" data-j-min="' + c.id + '"' + (isMin ? ' checked' : '') + '> الوزاريات</label>' +
'<a href="' + c.playlist + '" target="_blank" rel="noopener noreferrer" title="قائمة يوتيوب"><i class="fab fa-youtube"></i></a>' +
'</div>' +
'</div>';
}).join("") +
'</div>' +
'<h3 style="margin:22px 0 10px"><i class="fas fa-history"></i> سجل نتائج الامتحانات الأخيرة</h3>' +
(state.examHistory.length
? '<div class="sp-history-list">' +
state.examHistory.map(function (h) {
return '<div class="sp-hist-item"><strong>' + esc(h.label) + '</strong><span>' + esc(h.date) + '</span><b>' + h.pct + '% (' + h.score + '/' + h.total + ')</b></div>';
}).join("") +
'</div>'
: '<p class="sp-muted">لم تؤدِّ امتحاناً بعد — ابدأ الآن من تبويب «اختبر نفسك» ليظهر سجلك هنا.</p>') +
'</div>';
panel.querySelectorAll("input[data-j-lec]").forEach(function (inp) {
inp.addEventListener("change", function () {
state.completedChapters[inp.getAttribute("data-j-lec")] = inp.checked;
saveState(state);
renderJourney();
});
});
panel.querySelectorAll("input[data-j-min]").forEach(function (inp) {
inp.addEventListener("change", function () {
state.completedMinisterial[inp.getAttribute("data-j-min")] = inp.checked;
saveState(state);
renderJourney();
});
});
}
renderQuizSetup();
renderBacklog();
renderEinstein();
renderLeague();
renderFlashcards();
renderJourney();
}
function initEnrollForm() {
var form = document.getElementById("enroll2027Form");
if (!form) return;
var sd = getLiveSiteData();
var enrCfg = (sd && sd.enroll) || {};
var h1 = document.querySelector(".page-hero-card h1");
var lead = document.querySelector(".page-hero-card .page-hero-lead");
var pkgCards = document.querySelectorAll(".enroll-pkg-card h3");
if (h1 && enrCfg.title) h1.textContent = enrCfg.title;
if (lead && enrCfg.lead) lead.textContent = enrCfg.lead;
if (pkgCards[0] && enrCfg.pkg1Title) pkgCards[0].textContent = enrCfg.pkg1Title;
if (pkgCards[1] && enrCfg.pkg2Title) pkgCards[1].textContent = enrCfg.pkg2Title;
form.addEventListener("submit", function (ev) {
ev.preventDefault();
var name = (document.getElementById("enrName").value || "").trim();
var gov = (document.getElementById("enrGov").value || "").trim();
var phone = (document.getElementById("enrPhone").value || "").trim();
var pkg = (document.getElementById("enrPackage").value || "").trim();
var channel = form.querySelector('input[name="enrChannel"]:checked');
var via = channel ? channel.value : "whatsapp";
if (window.__AWAEL_AUTH__ && typeof window.__AWAEL_AUTH__.pushEnrollRequest === "function") {
window.__AWAEL_AUTH__.pushEnrollRequest({
name: name,
gov: gov,
phone: phone,
pkg: pkg,
via: via
});
} else {
try {
var rawEnr = JSON.parse(localStorage.getItem("awael_enroll_requests_v1") || "[]");
rawEnr.unshift({
id: "ENR-" + Date.now().toString(36).toUpperCase(),
name: name,
gov: gov,
phone: phone,
pkg: pkg,
via: via,
status: "new",
createdAt: new Date().toISOString().slice(0, 16).replace("T", " ")
});
localStorage.setItem("awael_enroll_requests_v1", JSON.stringify(rawEnr));
} catch (e) {}
}
var msg =
"السلام عليكم أستاذ مؤيد سليم الزيدي — طلب اشتراك في الدورة الإلكترونية 2027 (بوابة أوائل العراق 🇮🇶):\n" +
"• الاسم: " + name + "\n" +
"• المحافظة: " + gov + "\n" +
"• رقم الهاتف: " + phone + "\n" +
"• نظام الاشتراك: " + pkg;
var waNum = (enrCfg.whatsappPhone || "9647744888822").replace(/\D/g, "");
var tgUrl = enrCfg.telegramUrl || "https://t.me/Muaid92";
if (via === "telegram") {
window.open(tgUrl, "_blank", "noopener");
} else {
window.open("https://wa.me/" + waNum + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
}
var ok = document.getElementById("enrollConfirmMsg");
if (ok) {
ok.hidden = false;
ok.textContent = "✅ تم تحويل بيانات طلبك إلى مكتب التسجيل الرسمي عبر المحادثة لإكمال الاشتراك.";
}
});
}
document.addEventListener("DOMContentLoaded", function () {
initPlatform();
initEnrollForm();
});
})();
