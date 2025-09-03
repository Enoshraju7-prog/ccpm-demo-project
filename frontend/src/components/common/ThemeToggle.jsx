import { useTheme } from './ThemeProvider';

const ThemeToggle = ({ className = '', size = 'normal' }) => {
  const { theme, resolvedTheme, toggleTheme } = useTheme();

  const getIcon = () => {
    switch (theme) {
      case 'light':
        return '☀️';
      case 'dark':
        return '🌙';
      case 'system':
        return '💻';
      default:
        return '☀️';
    }
  };

  const getLabel = () => {
    switch (theme) {
      case 'light':
        return 'Switch to dark theme';
      case 'dark':
        return 'Switch to system theme';
      case 'system':
        return 'Switch to light theme';
      default:
        return 'Toggle theme';
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'small':
        return 'theme-toggle--small';
      case 'large':
        return 'theme-toggle--large';
      default:
        return '';
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className={`theme-toggle ${getSizeClass()} ${className}`}
      aria-label={getLabel()}
      title={`Current: ${theme} (${resolvedTheme}). Click to change.`}
      type="button"
    >
      <span className="theme-toggle__icon" aria-hidden="true">
        {getIcon()}
      </span>
      <span className="theme-toggle__text">
        {theme === 'system' ? 'Auto' : theme.charAt(0).toUpperCase() + theme.slice(1)}
      </span>
    </button>
  );
};

export default ThemeToggle;