/**
 * 通用面板容器
 * props.title 中文标题；props.en 英文副标题；props.aside 右侧附加信息
 */
export default function Panel({ title, en, aside, children, className = '', flush = false, note, accent = false }) {
  const classes = ['panel'];
  if (flush) classes.push('panel--flush');
  if (accent) classes.push('panel--accent');
  if (className) classes.push(className);

  return (
    <section className={classes.join(' ')}>
      {title || aside ? (
        <div className="panel__head">
          <h2 className="panel__title">
            {title}
            {en ? <span className="panel__title-en">{en}</span> : null}
          </h2>
          {aside ? <div className="section__aside">{aside}</div> : null}
        </div>
      ) : null}
      <div className="panel__body">{children}</div>
      {note ? <p className="panel__note">{note}</p> : null}
    </section>
  );
}
