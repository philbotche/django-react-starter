export default function Input({ label, error, icon: Icon, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-outline)' }}>
            <Icon size={18} />
          </span>
        )}
        <input
          className={`w-full h-12 border rounded-xl text-sm outline-none transition-all px-4 ${Icon ? 'pl-10' : ''} ${className}`}
          style={{
            borderColor: error ? 'var(--color-error)' : 'var(--color-outline-variant)',
            color: 'var(--color-on-surface)',
            backgroundColor: 'var(--color-surface)',
            '--tw-ring-color': 'var(--color-primary)',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = 'var(--color-primary)'
            e.target.style.boxShadow = '0 0 0 3px rgba(0,98,98,0.12)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? 'var(--color-error)' : 'var(--color-outline-variant)'
            e.target.style.boxShadow = 'none'
          }}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs" style={{ color: 'var(--color-error)' }}>{error}</p>
      )}
    </div>
  )
}
