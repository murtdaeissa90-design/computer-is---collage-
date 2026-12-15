/** زخرفة زجاجية ثلاثية الأبعاد (مكعب وحلقة وكرات). تظهر على الشاشات الكبيرة فقط ولا تؤثر على الهاتف. */
export default function GlassDecor({ disc = false }) {
  return (
    <div className="gx" aria-hidden="true">
      <div className="gx-cube">
        <i className="f1" /><i className="f2" /><i className="f3" /><i className="f4" /><i className="f5" /><i className="f6" />
      </div>
      <span className="gx-ring" />
      <span className="gx-orb a" />
      <span className="gx-orb b" />
      <span className="gx-orb c" />
      {disc && <span className="gx-disc" />}
    </div>
  );
}
