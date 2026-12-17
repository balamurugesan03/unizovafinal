import { asset } from '../lib/api';
import { useApi, useSeo, useTheme } from '../lib/hooks';
import { Arrow, FormStatus, Loader, PageEffect, useForm } from '../components/ui';
import NotFound from './NotFound';

export function ContactForm({ source = 'Contact page', message = '', className = 'wow fadeInUp' }) {
  const { bind, submit, status } = useForm({ firstName: '', lastName: '', email: '', phone: '', message });
  return (
    <form className={`contact-form form-style-border ${className}`} onSubmit={submit('/site-api/messages', { source })}>
      <div className="row">
        <div className="col-md-6"><input type="text" className="form-control" placeholder="First Name*" required {...bind('firstName')} /></div>
        <div className="col-md-6"><input type="text" className="form-control" placeholder="Last Name*" required {...bind('lastName')} /></div>
        <div className="col-md-6"><input type="email" className="form-control" placeholder="Email*" required {...bind('email')} /></div>
        <div className="col-md-6"><input type="tel" className="form-control" placeholder="Phone*" required {...bind('phone')} /></div>
        <div className="col-md-12"><textarea className="form-control" placeholder="Write Message" rows="4" {...bind('message')} /></div>
        <div className="col-md-12">
          <button type="submit" className="btn" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send Message'} <Arrow />
          </button>
          <FormStatus status={status} />
        </div>
      </div>
    </form>
  );
}

export default function Contact() {
  const { data, loading, error } = useApi('/site-api/content/contactPage');
  const ref = useTheme(!!data);
  useSeo(data);
  if (loading) return <Loader />;
  if (error || !data) return <NotFound />;

  return (
    <div ref={ref}>
      <PageEffect />
      <div className="content-wrapper">
        <section className="contact-top space-ptb bg-dark" style={data.bgImage ? { backgroundImage: `url(${asset(data.bgImage)})` } : undefined}>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-9 text-center">
                <div className="section-title mb-0 wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                  <span className="sub-title">{data.subTitle}</span>
                  <h1 className="title mb-0 h2">{data.title}</h1>
                </div>
                <div className="contact-title wow fadeInUp" data-wow-delay="0.7s" data-wow-duration="1500ms">{data.tagline}</div>
              </div>
              <div className="col-lg-12">
                <div className="contact-address-wrapper grid-wrapper grid-xl-4 grid-lg-2 grid-xs-1">
                  {(data.cards || []).map((c, i) => (
                    <div key={c.id} className="contact-address wow fadeInUp" data-wow-delay={`${0.2 * (i + 1)}s`} data-wow-duration="1500ms">
                      <h6 className="title">{c.title}</h6>
                      {(c.lines || []).map((l) => (
                        <p key={l.id} className={l.link ? 'phone' : 'info'}>
                          {l.link ? <a href={l.link}>{l.text}</a> : l.text}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-ptb">
          <div className="container">
            <div className="row">
              <div className="col-lg-6">
                <div className="contact-box pe-xl-4 wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                  {data.mapUrl && <iframe className="map map-style-02" title="Map" src={data.mapUrl} allowFullScreen loading="lazy" />}
                </div>
              </div>
              <div className="col-lg-6 mt-4 mt-md-5 mt-lg-0">
                <div className="contact-us-form ps-xl-4">
                  <div className="section-title wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                    <span className="sub-title">{data.form?.subTitle}</span>
                    <h3 className="title">{data.form?.title}</h3>
                    <p>{data.form?.text}</p>
                  </div>
                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
