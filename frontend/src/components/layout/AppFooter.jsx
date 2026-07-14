import { Link } from 'react-router-dom'

export default function AppFooter() {
  return (
    <footer className="w-full flex flex-col items-center gap-4 py-8 border-t"
      style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
      <div className="flex flex-wrap justify-center gap-8">
        <Link
          to="/mentions-legales"
          className="text-xs transition-colors hover:underline"
          style={{ color: '#64748b' }}
        >
          Mentions légales
        </Link>
        <Link
          to="/contact"
          className="text-xs transition-colors hover:underline"
          style={{ color: '#64748b' }}
        >
          Contact
        </Link>
      </div>
      <p className="text-[10px] uppercase tracking-widest" style={{ color: '#cbd5e1' }}>
        © {new Date().getFullYear()} MyApp. Tous droits réservés.
      </p>
    </footer>
  )
}
