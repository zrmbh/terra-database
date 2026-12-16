/** 提示条 */
export default function Notice({ title, children, variant = 'info', icon = true }) {
  const classes = ['notice'];
  if (variant === 'warn') classes.push('notice--warn');

  return (
    <div className={classes.join(' ')} role="note">
      {icon ? (
        <span className="notice__icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.4" stroke="currentColor" strokeWidth="1.1" />
            <path d="M8 4.6v4.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="8" cy="11.3" r="0.8" fill="currentColor" />
          </svg>
        </span>
      ) : null}
      <div>
        {title ? <div className="notice__title">{title}</div> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
