import { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'سياسة الخصوصية وملفات تعريف الارتباط | وظيفتك اليوم',
  description: 'توضح سياسة الخصوصية كيفية التعامل مع المعلومات التقنية وملفات تعريف الارتباط وخدمات الإعلانات في منصة وظيفتك اليوم.',
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        eyebrow="الخصوصية والأمان"
        title="سياسة الخصوصية"
        description="تاريخ آخر تحديث: 5 ديسمبر 2026. توضح هذه السياسة ممارسات الخصوصية والخدمات المستخدمة في الموقع."
        icon={ShieldCheck}
        compact
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Content sections */}
        <div className="bg-white rounded-3xl border border-line p-6 sm:p-10 space-y-9 text-[15px] text-ink-700 leading-[2]">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-ink-950 flex items-center gap-2 border-s-4 border-saffron-500 ps-3">
              1. مقدمة ونطاق التطبيق
            </h2>
            <p>
              نحن في منصة <strong>«وظيفتك اليوم»</strong> نولي حماية خصوصية زوارنا ومستخدمينا أهمية بالغة وأولوية قصوى. توضح هذه الوثيقة طبيعة المعلومات الشخصية وغير الشخصية التي نتلقاها ونجمعها أثناء زيارتكم للموقع وكيفية استخدامها وحمايتها.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-ink-950 flex items-center gap-2 border-s-4 border-saffron-500 ps-3">
              2. ملفات الدخول وسجلات السيرفر (Log Files)
            </h2>
            <p>
              قد يسجل مزود استضافة الموقع معلومات تقنية عند زيارة الصفحات، مثل عنوان بروتوكول الإنترنت ونوع المتصفح ووقت الطلب والصفحة المطلوبة، وذلك لأغراض تشغيل الخدمة وأمنها ومعالجة الأعطال. وقد تختلف البيانات التي يسجلها مزود الخدمة بحسب إعداداته وسياساته.
            </p>
          </section>

          <section className="space-y-3 bg-paper-2 p-5 rounded-2xl border border-line">
            <h2 className="text-lg font-black text-ink-950 flex items-center gap-2 border-s-4 border-saffron-500 ps-3">
              3. ملفات تعريف الارتباط والإعلانات
            </h2>
            <p>
              قد تستخدم خدمات الأطراف الثالثة ملفات تعريف الارتباط أو تقنيات مشابهة لتشغيل خدماتها وقياس الأداء. وعند تفعيل إعلانات Google على الموقع، قد تستخدم Google وشركاؤها ملفات تعريف الارتباط لعرض الإعلانات وقياسها، بما في ذلك إعلانات تستند إلى زيارات سابقة لهذا الموقع أو لمواقع أخرى.
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-ink-800 pt-2 list-disc list-inside">
              <li>
                يستخدم الموقع Google Tag Manager لإدارة الوسوم. وقد تجمع الخدمات التي تُحمّل من خلاله بيانات وفقاً لإعداداتها وسياساتها.
              </li>
              <li>
                يمكن للمستخدمين إدارة إعدادات الإعلانات المخصصة أو إيقافها من خلال <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-saffron-700 font-bold underline">إعدادات إعلانات Google</a>.
              </li>
              <li>
                للمزيد عن كيفية استخدام Google للمعلومات، راجع <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-saffron-700 font-bold underline">تقنيات الإعلان لدى Google</a>.
              </li>
              <li>
                قد تعمل ملفات تعريف الارتباط والإعلانات وفق إعدادات المستخدم وموقعه الجغرافي. وعند عرض إعلانات لمستخدمين في المنطقة الاقتصادية الأوروبية أو المملكة المتحدة أو سويسرا، سنهيئ آلية موافقة معتمدة من Google حسب متطلبات Google وسياسة الموافقة المعمول بها.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-ink-950 flex items-center gap-2 border-s-4 border-saffron-500 ps-3">
              4. الروابط الخارجية ومواقع التوظيف الرسمية
            </h2>
            <p>
              يحتوي موقعنا على روابط تقود إلى مواقع خارجية (مثل منصة جدارات، منصة أبشر توظيف، بوابات التوظيف الرسمية للشركات والوزارات). يرجى العلم بأننا لا نتحكم في سياسات الخصوصية الخاصة بهذه المواقع الخارجية، ونشجعكم على مراجعة سياسة الخصوصية لكل موقع تزورونه عند الخروج من منصتنا.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-ink-950 flex items-center gap-2 border-s-4 border-saffron-500 ps-3">
              5. خصوصية الأطفال
            </h2>
            <p>
              حماية خصوصية الأطفال هي جزء أساسي من سياستنا. نحن لا نجمع عن عمد أي معلومات تعريف شخصية من الأطفال دون سن 13 عاماً. إذا كان أحد الوالدين أو الأوصياء يعتقد أن لدينا في قاعدة بياناتنا معلومات تعريف شخصية لطفل، يرجى الاتصال بنا فوراً وسنبذل قصارى جهدنا لإزالة هذه المعلومات على الفور.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-ink-950 flex items-center gap-2 border-s-4 border-saffron-500 ps-3">
              6. الموافقة والتحديثات
            </h2>
            <p>
              قد نحدّث هذه السياسة عند تغير الخدمات أو المتطلبات ذات الصلة، وسننشر النسخة المحدثة في هذه الصفحة مع تاريخ التحديث.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
