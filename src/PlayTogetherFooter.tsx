import SiteBrand from './SiteBrand';
import { PlatformStoreBadge } from './StoreBadge';

export default function PlayTogetherFooter() {
  return (
    <footer className="pt-footer">
      <SiteBrand footer/>
      <nav className="pt-footer-links" aria-label="Footer">
        <a href="/support">Support</a>
        <a href="/about">About</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/play-together-help">Help &amp; safety</a>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Data &amp; attribution</a>
        <a href="/contact">Contact</a>
      </nav>
      <span>Find courts, Find players. Play more.</span>
      <PlatformStoreBadge/>
    </footer>
  );
}
