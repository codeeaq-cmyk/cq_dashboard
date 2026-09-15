import { useTheme } from '../context/ThemeContext'
import { IconMoon, IconSun } from './icons'

export default function ThemeToggle({ className = '', iconOnly = false }) {
  const { theme, toggleTheme } = useTheme()
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      className={`theme-toggle ${iconOnly ? 'theme-toggle-icon-only' : ''} ${className}`}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {theme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
      <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
    </button>
  )
}
