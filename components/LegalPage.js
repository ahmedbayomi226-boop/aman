export default function LegalPage({ title, updated, children }) {
  return (
    <div>
      <div className="container page-head">
        <h1>{title}</h1>
        <p>آخر تحديث: {updated}</p>
      </div>
      <div className="container-sm" style={{ paddingBottom: 30 }}>
        <div className="card legal">{children}</div>
      </div>
    </div>
  );
}
