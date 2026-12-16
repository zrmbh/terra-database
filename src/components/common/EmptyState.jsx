export default function EmptyState({ title = '没有匹配的记录', children, action }) {
  return (
    <div className="empty">
      <div className="empty__title">{title}</div>
      {children ? <div className="small">{children}</div> : null}
      {action}
    </div>
  );
}
