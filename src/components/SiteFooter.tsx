import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { site } from '@/content/site';
import { services } from '@/content/services';
import { Icon } from './Icon';
import { Brand } from './SiteHeader';

async function Year() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="board">
        <div className="footer-top">
          <div>
            <Brand />
            <p className="footer-about">{site.title}. {site.responseTime}.</p>
            <p className="status" style={{ marginTop: 22 }}>
              <i /> {site.availability}
            </p>
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Work with me</h4>
            <ul>
              <li><Link href="/estimate">Request an estimate</Link></li>
              <li><Link href="/idea-lab">Idea Lab</Link></li>
              <li><Link href="/case-studies">Case studies</Link></li>
              <li><Link href="/about">About</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul className="footer-contact">
              <li><a href={`mailto:${site.email}`}><Icon name="mail" /> {site.email}</a></li>
              <li><a href={site.phoneHref}><Icon name="phone" /> {site.phone}</a></li>
              <li><a href={site.bookingUrl} target="_blank" rel="noopener noreferrer"><Icon name="calendar" /> Book a 20-min call</a></li>
              <li><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Icon name="pin" /> {site.location}</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© <Year /> {site.brand}</span>
          <span>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            {'  ·  '}
            <a href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
