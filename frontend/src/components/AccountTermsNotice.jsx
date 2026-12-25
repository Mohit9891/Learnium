import { Link } from 'react-router-dom';

export default function AccountTermsNotice() {
  return <p className="mt-3 text-center text-xs leading-5 text-ink/65">
    By creating an account, including with Google, you agree to the{' '}
    <Link to="/terms" className="text-violet-deep underline underline-offset-2">Terms</Link> and{' '}
    <Link to="/privacy" className="text-violet-deep underline underline-offset-2">Privacy Policy</Link>.
    {' '}If you’re under 18, ask your parent or guardian to review and approve them.
  </p>;
}
