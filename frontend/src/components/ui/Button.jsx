export default function Button({
  children,
  variant = 'primary',
  loading = false,
  className = '',
  ...props
}) {
  const styles = {
    primary: {
      backgroundColor: 'var(--color-primary)',
      color: 'var(--color-on-primary)',
    },
    secondary: {
      backgroundColor: 'var(--color-secondary-container)',
      color: 'var(--color-primary)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--color-primary)',
    },
  }

  return (
    <button
      disabled={loading || props.disabled}
      className={`w-full h-12 rounded-full font-semibold text-sm transition-opacity flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      style={styles[variant]}
      {...props}
    >
      {loading ? (
        <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
      ) : children}
    </button>
  )
}
