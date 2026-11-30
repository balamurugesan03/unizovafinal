import { useState } from 'react';
import { Link } from 'react-router-dom';
import { asset, esc, post } from '../lib/api';
import { useSite } from '../lib/hooks';

const ARROW_PATH =
  'M30.713 16.090c0.009-0.041 0.014-0.087 0.014-0.135 0-0.004-0-0.008-0-0.011v0.001c-0.006-0.184-0.079-0.35-0.196-0.475l0 0-10-10c-0.136-0.135-0.323-0.218-0.529-0.218-0.415 0-0.751 0.336-0.751 0.751 0 0.206 0.083 0.393 0.218 0.528l8.721 8.72h-26.189c-0.414 0-0.75 0.336-0.75 0.75s0.336 0.75 0.75 0.75v0h26.188l-8.72 8.719c-0.136 0.136-0.22 0.324-0.22 0.531 0 0.415 0.336 0.751 0.751 0.751 0.207 0 0.395-0.084 0.531-0.22l10-10.001c0.025-0.026 0.017-0.064 0.038-0.093 0.040-0.052 0.098-0.088 0.124-0.151 0.013-0.050 0.020-0.108 0.020-0.167 0-0.011-0-0.021-0.001-0.032l0 0.002z';

export const Arrow = ({ color = '#ffffff' }) => (
  <svg fill={color} width="18px" height="18px" viewBox="0 0 32 32">
    <path d={ARROW_PATH} />
  </svg>
);

const SOCIAL_SVG = {
  facebook: (
    <svg width="22" height="22" fill="#23a455" viewBox="0 0 320 512">
      <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
    </svg>
  ),
  instagram: (
    <svg width="22" height="22" fill="#23a455" viewBox="0 0 16 16">
      <path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.9 3.9 0 0 0-1.417.923A3.9 3.9 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.9 3.9 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.9 3.9 0 0 0-.923-1.417A3.9 3.9 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599s.453.546.598.92c.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.5 2.5 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.5 2.5 0 0 1-.92-.598 2.5 2.5 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233s.008-2.388.046-3.231c.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92s.546-.453.92-.598c.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92m-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217m0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334" />
    </svg>
  ),
};

export function SocialIcon({ icon }) {
  const key = String(icon || '').toLowerCase();
  if (SOCIAL_SVG[key]) return SOCIAL_SVG[key];
  const fa = { linkedin: 'linkedin-in', twitter: 'x-twitter', x: 'x-twitter' }[key] || key;
  return <i className={`fa-brands fa-${fa}`} style={{ color: '#23a455', fontSize: 20 }} />;
}

export const tel = (phone = '') => 'tel:' + phone.replace(/\s/g, '');

// Internal links use the router; external, mail and phone links use a plain anchor.
export function SmartLink({ to = '', children, ...rest }) {
  if (!to || to === '#') return <a href="#" onClick={(e) => e.preventDefault()} {...rest}>{children}</a>;
  if (/^(https?:|mailto:|tel:|\/\/)/.test(to)) {
    const ext = /^https?:|^\/\//.test(to);
    return <a href={to} {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>{children}</a>;
  }
  return <Link to={to.startsWith('/') ? to : '/' + to} {...rest}>{children}</Link>;
}

export function Loader() {
  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '70vh' }}>
      <div className="spinner-border text-success" role="status" />
    </div>
  );
}

export function InnerBanner({ banner = {}, rounded = true }) {
  return (
    <section>
      <div
        className={`inner-banner bg-holder ${rounded ? 'rounded-section' : ''} jarallax`}
        style={banner.image ? { backgroundImage: `url(${asset(banner.image)})` } : undefined}
      >
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <h1 className="title">{banner.title}</h1>
              {banner.description && <p className="description">{banner.description}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PageEffect() {
  return (
    <div className="container-fluid">
      <div className="item-efftect">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="efftect overflow-hidden" />
        ))}
      </div>
    </div>
  );
}

export function ServiceCard({ item, as = 'div', headingLevel = 5, delay = 0.1 }) {
  const H = `h${headingLevel}`;
  const inner = (
    <>
      <div className="service-icon">
        {item.icon && <img loading="lazy" className="img-fluid main-icon" src={asset(item.icon)} alt="" />}
        {item.hoverIcon && <img loading="lazy" className="img-fluid hover-icon" src={asset(item.hoverIcon)} alt="" />}
      </div>
      <div className="service-content">
        <H className="service-title">{item.title}</H>
        <p className="service-description">{item.description}</p>
      </div>
    </>
  );
  const props = { className: 'service-item wow fadeInUp', 'data-wow-delay': `${delay}s`, 'data-wow-duration': '1500ms' };
  return as === 'link' ? <SmartLink to={item.link} {...props}>{inner}</SmartLink> : <div {...props}>{inner}</div>;
}

export function Counter({ c, className = 'counter counter-style-1 pgsDownToUP wow fadeInUp' }) {
  return (
    <div className={className} data-wow-delay="0.2s" data-wow-duration="1500ms">
      <div className="counter-number">
        <span className="timer mb-0" data-to={c.value} data-speed="2000">{c.value}</span>
        <span className="suffix">{c.suffix}</span>
      </div>
      <div className="counter-info">
        <span className="counter-title">{c.label}</span>
      </div>
    </div>
  );
}

// Carousels are rendered as HTML strings: Owl Carousel restructures its children,
// so React must not manage the nodes inside it.
export function Testimonials({ className = 'space-ptb' }) {
  const { testimonials = [], reviews = {} } = useSite();
  if (!testimonials.length) return null;
  const html = testimonials
    .map(
      (t) => `<div class="item" data-cursor-type="arrow"><div class="testimonial-wrapper">
        <div class="testimonial-quote"><i class="fa-solid fa-quote-left"></i></div>
        <div class="testimonial-content"><p>${esc(t.content)}</p></div>
        <div class="testimonial-author"><div class="author-info">
          <h6 class="author-name">${esc(t.name)}</h6><span class="author-position">${esc(t.position)}</span>
        </div></div></div></div>`
    )
    .join('');
  return (
    <section className={className}>
      <div className="container">
        <div className="row justify-content-between">
          <div className="col-lg-4 col-md-5">
            <div className="action-box">
              <div className="client-reviews wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                <ul className="client-profile">
                  {(reviews.avatars || []).map((a) => (
                    <li key={a.id}>
                      <img loading="lazy" className="img-fluid" src={asset(a.image)} alt="Client" />
                    </li>
                  ))}
                </ul>
                <div className="reviews">
                  <span className="reviews-number text-white"> {reviews.reviewsCount}</span> <span>{reviews.reviewsLabel}</span>
                </div>
              </div>
              <div className="action-box-content wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                <div className="counter counter-style-1 p-0">
                  <div className="counter-number">
                    <h2 className="timer" data-to={reviews.counterValue} data-speed="2000">{reviews.counterValue}</h2>
                    <h2 className="suffix mb-0">{reviews.counterSuffix}</h2>
                  </div>
                </div>
                <p className="rating-description">{reviews.text}</p>
              </div>
            </div>
          </div>
          <div className="col-lg-8 mt-4 mt-lg-0 overflow-hidden wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
            <div
              key={html}
              className="owl-carousel owl-nav-center slider-overflow"
              data-nav-arrow="true"
              data-items="1"
              data-lg-items="1"
              data-md-items="1"
              data-sm-items="1"
              data-xs-items="1"
              data-space="24"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ClientLogos() {
  const { clients = [], reviews = {} } = useSite();
  if (!clients.length) return null;
  const html = clients
    .map((c) => {
      const im = `<img loading="lazy" class="img-fluid" src="${esc(asset(c.logo))}" alt="${esc(c.name)}">`;
      return `<div class="item">${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noreferrer">${im}</a>` : im}</div>`;
    })
    .join('');
  return (
    <section className="client-logo-section wow fadeInUp">
      <div className="space-ptb">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-12">
              <h6 className="trusted-client">{reviews.clientsTitle}</h6>
              <div className="client-logos">
                <div
                  key={html}
                  className="owl-carousel client-logo-slider"
                  data-cursor-type="arrow"
                  data-nav-dots="false"
                  data-nav-arrow="false"
                  data-items="6"
                  data-lg-items="5"
                  data-md-items="4"
                  data-sm-items="3"
                  data-xs-items="3"
                  data-xx-items="2"
                  data-space="82"
                  data-autoheight="true"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => {
      const { value } = e.target; // read now: the updater below runs later
      setValues((v) => ({ ...v, [name]: value }));
    },
  });
  const submit = (path, extra = {}) => async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending', message: '' });
    try {
      await post(path, { ...values, ...extra });
      setValues(initial);
      setStatus({ state: 'done', message: 'Thank you! We will get back to you soon.' });
    } catch (err) {
      setStatus({ state: 'error', message: err.message });
    }
  };
  return { bind, submit, status };
}

export function FormStatus({ status }) {
  if (!status.message) return null;
  return (
    <div className={`mt-3 small ${status.state === 'error' ? 'text-danger' : 'text-success'}`} role="status">
      {status.message}
    </div>
  );
}
