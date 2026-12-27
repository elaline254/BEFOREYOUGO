import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="BEFOREYOUGO home">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>BEFOREYOUGO</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/explore">Explore</Link>
          <Link href="/sell">My listings</Link>
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/messages">Messages</Link>
        </nav>
        <div className="nav-actions">
          <Link className="nav-signin" href="/account?mode=login">Sign in</Link>
          <Link className="button button-primary" href="/sell/new">Post an item</Link>
        </div>
      </div>
    </header>
  );
}
