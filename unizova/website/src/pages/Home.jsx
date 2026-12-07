import { asset, esc } from '../lib/api';
import { useApi, useSeo, useSite, useTheme } from '../lib/hooks';
import { Arrow, ClientLogos, Counter, FormStatus, Loader, PageEffect, ServiceCard, SmartLink, Testimonials, tel, useForm } from '../components/ui';
import NotFound from './NotFound';

function HomeContactForm() {
  const { bind, submit, status } = useForm({ firstName: '', email: '', subject: '', message: '' });
  return (
    <form className="contact-form form-style-fill" onSubmit={submit('/site-api/messages', { source: 'Home page' })}>
      <div className="row">
        <div className="col-md-12"><input type="text" className="form-control" placeholder="First Name*" required {...bind('firstName')} /></div>
        <div className="col-md-12"><input type="email" className="form-control" placeholder="Email*" required {...bind('email')} /></div>
        <div className="col-md-12"><input type="text" className="form-control" placeholder="Subject*" required {...bind('subject')} /></div>
        <div className="col-md-12"><textarea className="form-control" placeholder="Write Message" rows="3" {...bind('message')} /></div>
        <div className="col-md-12">
          <button type="submit" className="btn btn-dark" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send Message'} <Arrow />
          </button>
          <FormStatus status={status} />
        </div>
      </div>
    </form>
  );
}

export default function Home() {
  const { settings } = useSite();
  const { data, loading, error } = useApi('/site-api/content/home');
  const ref = useTheme(!!data);
  useSeo(data);

  if (loading) return <Loader />;
  if (error || !data) return <NotFound />;
  const { hero = {}, about = {}, services = {}, contact = {} } = data;
  const marquee = data.marquee || [];
  const slides = (hero.images || []).map((i, n) => `<img src="${esc(asset(i.image))}" alt="${n === 0 ? esc(hero.title || "") : ""}"${n === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}>`).join("");

  return (
    <div ref={ref}>
      <PageEffect />

      <section>
        <div className="main-banner main-banner-1">
          <div id="bg-slider" key={slides} dangerouslySetInnerHTML={{ __html: slides }} />
          <div className="main-banner-content h-100">
            <div className="container h-100">
              <div className="row h-100 align-items-center">
                <div className="col-md-12">
                  <div className="banner-content">
                    <h1 className="title wow fadeInUp" data-wow-delay="0.0s" data-wow-duration="1500ms">{hero.title}</h1>
                    <div className="banner-info wow fadeInUp" data-wow-delay="0.8s" data-wow-duration="1500ms">
                      {hero.buttonText && (
                        <div className="get-started-btn">
                          <SmartLink className="btn btn-dark" to={hero.buttonLink}>
                            {hero.buttonText} <Arrow />
                          </SmartLink>
                        </div>
                      )}
                      {hero.showPhone && (
                        <div className="call-center-box">
                          <div className="call-icon"><i className="bi bi-telephone-outbound-fill" /></div>
                          <div className="call-info"><a href={tel(settings.phone)}>{settings.phone}</a></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="content-wrapper">
        {marquee.length > 0 && (
          <section>
            <div className="space-medium-ptb">
              <div className="container-fluid p-0">
                <div className="row g-0">
                  <div className="col-md-12">
                    <div className="marquee-wrapper marquee-fade">
                      <div className="marquee-inner">
                        {[...marquee, ...marquee].map((m, i) => (
                          <div key={m.id + i} className="marquee-item"><span className="title">{m.text}</span></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="space-medium-ptb">
          <div className="container">
            <div className="row justify-content-between">
              <div className="col-lg-7 mb-5 mb-lg-0">
                <div className="d-flex flex-column justify-content-between h-100">
                  <div className="section-title wow fadeInUp">
                    <span className="sub-title">{about.subTitle}</span>
                    <h2 className="title">{about.title}</h2>
                    <p className="mb-4 pb-0 pb-md-3">{about.text}</p>
                  </div>
                  {about.buttonText && (
                    <div className="row">
                      <div className="col-sm-12 mt-4 mt-sm-0">
                        <div className="mb-4 pb-0 pb-md-3 wow fadeInUp">
                          <SmartLink className="btn" to={about.buttonLink}>{about.buttonText} <Arrow /></SmartLink>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="row mt-4">
                    {(about.counters || []).map((c) => (
                      <div key={c.id} className="col-sm-6"><Counter c={c} /></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="col-lg-5">
                <div className="about-img ps-xl-5">
                  {about.image && <img className="img-fluid radius-20 wow pgsRightToLeft" src={asset(about.image)} alt={about.title} />}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-ptb">
          <div className="container-fluid">
            <div className="row justify-content-between">
              <div className="col-xxl-5 col-lg-6">
                <div className="section-title mb-0 wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                  <span className="sub-title">{services.subTitle}</span>
                  <h2 className="title mb-0">{services.title}</h2>
                </div>
              </div>
            </div>
            <div className="row mt-4 mt-md-5">
              <div className="col-sm-12">
                <div className="services grid-wrapper grid-xl-3 grid-lg-2 grid-xs-1">
                  {(services.items || []).map((s) => (
                    <ServiceCard key={s.id} item={s} as="link" headingLevel={4} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {data.showTestimonials && <Testimonials className="space-small-pt space-pb" />}

        <section>
          <div className="space-ptb rounded-section bg-dark">
            <div className="container">
              <div className="row justify-content-center">
                <div className="col-md-12">
                  <div className="grid-wrapper grid-xl-2 grid-lg-2 align-items-center grid-md-1">
                    <div className="grid-left">
                      <div className="section-title wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                        <div className="title-border">
                          <span className="sub-title">{contact.subTitle}</span>
                          <h2 className="title">{contact.title}</h2>
                        </div>
                        <p>{contact.text}</p>
                      </div>
                      <div className="grid-wrapper grid-xl-2 grid-lg-2 grid-md-2 grid-xs-1 grid-gap-50">
                        <div className="contact-icon-box wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                          <div className="icon-box-info">
                            <h6 className="title">Call Center</h6>
                            <ul><li><a href={tel(settings.phone)}>{settings.phone}</a></li></ul>
                          </div>
                        </div>
                        <div className="contact-icon-box wow fadeInUp" data-wow-delay="0.3s" data-wow-duration="1500ms">
                          <div className="icon-box-info">
                            <h6 className="title">Email</h6>
                            <ul><li><a className="email" href={`mailto:${settings.email}`}>{settings.email}</a></li></ul>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="grid-right">
                      <div className="contact-form-box wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                        <div className="section-title mb-4 pb-lg-2">
                          <h4 className="title">{contact.formTitle}</h4>
                          <p className="text-white">{contact.formText}</p>
                        </div>
                        <HomeContactForm />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {data.showClients && <ClientLogos />}
      </div>
    </div>
  );
}
