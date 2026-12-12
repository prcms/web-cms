import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Stripe } from '../../app-shell/Stripe.jsx';
import { Footer } from '../../app-shell/Footer.jsx';
import { Card } from '../../design-system/components/index.js';
import { useAuth } from '../../auth/AuthContext.jsx';

function StaticDocPage({ titleKey, bodyKey }) {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Stripe />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
        <Card title={t(titleKey)}>
          <p className="text-sm leading-6 text-slate-700">{t(bodyKey)}</p>
          <div className="mt-6">
            <Link
              to={user?.homePath || '/signin'}
              className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Back to system
            </Link>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

export function HelpPage() {
  return <StaticDocPage titleKey="static.helpTitle" bodyKey="static.helpBody" />;
}

export function AccessibilityPage() {
  return <StaticDocPage titleKey="static.accessibilityTitle" bodyKey="static.accessibilityBody" />;
}

export function PrivacyPage() {
  return <StaticDocPage titleKey="static.privacyTitle" bodyKey="static.privacyBody" />;
}
