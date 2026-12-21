import Spinner from './Spinner.jsx'
import { iconForLabel } from './buttonIcons.js'

function Button({
  children,
  href,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  icon,
  ...rest
}) {
  const classes = `ui-btn ui-btn--${variant} ui-btn--${size}${loading ? ' ui-btn--loading' : ''}${className ? ` ${className}` : ''}`
  const iconName = icon ?? iconForLabel(children)
  const content = (
    <>
      {loading && <Spinner size="sm" />}
      {!loading && iconName && <i className={`fas ${iconName} ui-btn__icon`} aria-hidden="true" />}
      {children}
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      {...rest}
    >
      {content}
    </button>
  )
}

export default Button