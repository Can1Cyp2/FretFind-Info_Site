import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SITE } from '../lib/config';
import { useAuth } from '../lib/AuthContext';

const NAV_LINKS = [
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/support', label: 'Support' },
  { to: '/delete-account', label: 'Delete account' },
];

export default function Layout() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
            {SITE.appName}
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/signin">{user ? 'Account' : 'Sign in'}</NavLink>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>
            © {new Date().getFullYear()} {SITE.developer}
          </span>
          <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
          <a href={SITE.appRepoUrl} target="_blank" rel="noreferrer noopener">
            Source code
          </a>
        </div>
      </footer>
    </div>
  );
}
