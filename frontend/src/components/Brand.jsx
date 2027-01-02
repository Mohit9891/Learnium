import Logo from './Logo';

export default function Brand({ className = '', dark = false, logoClassName = 'h-7 w-auto' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Logo className={logoClassName} rounded="rounded-xs" />
      <span className={`font-brand font-extrabold tracking-tight ${dark ? 'text-white' : 'text-brand'}`}>Learnium</span>
    </span>
  );
}
