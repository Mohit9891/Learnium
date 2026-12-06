import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Clock, Layers, Bot, Sparkles, ShieldCheck } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';

const FEATURES = {
  flashcards: {
    name: 'Flashcards',
    Icon: Layers,
    blurb: 'Turn every chapter into quick recall cards and revise in minutes.',
    perks: [
      'Auto-made flashcards for every chapter',
      'Spaced repetition so you revise at the right time',
      'Track what you remember and what needs another look',
    ],
  },
  'ai-tutor': {
    name: 'AI Tutor',
    Icon: Bot,
    blurb: 'Ask any doubt and get clear, step-by-step explanations.',
    perks: [
      'Ask doubts in your own words, any time',
      'Step-by-step solutions, not just final answers',
      'Explanations tuned to your exam and level',
    ],
  },
};

const FALLBACK = {
  name: 'Premium access',
  Icon: Sparkles,
  blurb: 'Unlock the paid Learnium tools.',
  perks: ['Flashcards', 'AI Tutor'],
};

// Shown under the QR. The owner authenticates each payment manually, so we
// ask the buyer to allow a short window before the feature unlocks.
const PAYMENT_NOTE = 'After 10 minutes your payment will be authenticated.';

export default function Upgrade() {
  const [params] = useSearchParams();
  const featureKey = params.get('feature') || '';
  const feature = FEATURES[featureKey] || FALLBACK;
  const { name, Icon, blurb, perks } = feature;
  const [qrFailed, setQrFailed] = useState(false);

  usePageMeta({
    title: `Unlock ${name}`,
    description: `Pay for ${name} on Learnium with Google Pay.`,
    path: `/upgrade?feature=${featureKey}`,
    noindex: true,
  });

  return (
    <div className="bg-white min-h-screen px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-caption text-ink/60 hover:text-ink"
        >
          ← Dashboard
        </Link>

        <div className="mt-6 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-xs border border-violet/30 bg-violet/10 px-2 py-1 text-micro-cap font-semibold uppercase tracking-wide text-violet">
            <Icon size={13} />
            Paid
          </span>
          <h1 className="mt-4 font-display font-medium text-heading-xl text-ink-deep">
            Unlock {name}
          </h1>
          <p className="mt-2 max-w-md text-body-md text-ink/60">{blurb}</p>
        </div>

        {/* Payment card */}
        <div className="mt-8 rounded-xl border border-hairline-cloud bg-white p-6 sm:p-8 text-center">
          <p className="font-display font-semibold text-heading-sm text-ink-deep">
            Scan to pay with Google Pay
          </p>
          <p className="mt-1 text-caption text-ink/50">
            Open Google Pay on your phone and scan the QR below.
          </p>

          <div className="mt-6 flex justify-center">
            {qrFailed ? (
              <div className="flex h-64 w-64 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-hairline-cool bg-hairline-cloud/20 px-6 text-center sm:h-80 sm:w-80">
                <ShieldCheck size={28} className="text-ink/30" />
                <p className="text-caption text-ink/50">
                  QR code is being updated. Please check back shortly.
                </p>
              </div>
            ) : (
              <img
                src="/googlepay-qr.png"
                alt={`Google Pay QR code to pay for ${name}`}
                width={320}
                height={320}
                className="h-64 w-64 rounded-lg border border-hairline-cloud bg-white object-contain sm:h-80 sm:w-80"
                onError={() => setQrFailed(true)}
              />
            )}
          </div>

          <p className="mt-5 font-display font-bold text-heading-lg text-ink-deep">
            ₹149 <span className="text-caption font-normal text-ink/50">only</span>
          </p>

          <p className="mt-6 inline-flex items-start gap-2 rounded-md bg-lime/20 px-4 py-3 text-body-md font-medium text-ink-deep">
            <Clock size={18} className="mt-0.5 shrink-0" />
            {PAYMENT_NOTE}
          </p>

          <p className="mt-4 text-caption text-ink/50">
            Keep the payment screenshot. If {name} is not unlocked after 10 minutes, reply to the
            payment with your registered email.
          </p>
        </div>

        {/* What you unlock */}
        <div className="mt-8">
          <p className="text-micro-cap font-semibold uppercase tracking-[0.15em] text-ink/40">
            What you unlock
          </p>
          <ul className="mt-3 space-y-2">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-3 text-body-md text-ink/70">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet/10">
                  <Check size={13} className="text-violet" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-8 text-caption text-ink/40">
          One-time payment. Your access stays active on your Learnium account.
        </p>
      </div>
    </div>
  );
}
