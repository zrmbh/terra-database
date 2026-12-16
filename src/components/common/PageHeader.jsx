/** 页面标题区 */
export default function PageHeader({ eyebrow, title, subtitle, desc, meta, actions }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow ? <div className="page-head__eyebrow">{eyebrow}</div> : null}
        <h1 className="page-head__title">
          {title}
          {subtitle ? <span>{subtitle}</span> : null}
        </h1>
        {desc ? <p className="page-head__desc">{desc}</p> : null}
        {meta ? <div className="page-head__meta">{meta}</div> : null}
      </div>
      {actions ? <div className="row gap-8 wrap">{actions}</div> : null}
    </header>
  );
}
