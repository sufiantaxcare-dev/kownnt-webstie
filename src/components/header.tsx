import { site } from '@/content/site';
import { mainNav } from '@/content/pages';
import { BrandLockup } from './brand';
import { MainNav } from './main-nav';
import { MobileNav } from './mobile-nav';

export function Header(): React.JSX.Element {
  const groups = mainNav();
  return (
    <header className="k-header">
      <div className="k-container k-header-inner">
        <BrandLockup />
        <MainNav groups={groups} />
        <div className="k-header-actions">
          <a className="k-link-quiet k-hide-sm" href={site.logInUrl}>
            Log in
          </a>
          <a className="k-btn k-btn-white k-btn-sm" href={site.getStartedUrl}>
            Get started <span className="k-hide-xs" aria-hidden>→</span>
          </a>
          <MobileNav groups={groups} logInUrl={site.logInUrl} />
        </div>
      </div>
      <span className="k-progress" aria-hidden />
    </header>
  );
}
