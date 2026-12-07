import { asset } from '../lib/api';
import { useApi, useSeo, useTheme } from '../lib/hooks';
import { ClientLogos, Counter, InnerBanner, Loader, PageEffect, Testimonials } from '../components/ui';
import NotFound from './NotFound';

export default function About() {
  const { data, loading, error } = useApi('/site-api/content/about');
  const ref = useTheme(!!data);
  useSeo(data);
  if (loading) return <Loader />;
  if (error || !data) return <NotFound />;
  const { intro = {}, mission = {} } = data;

  return (
    <div ref={ref}>
      <PageEffect />
      <InnerBanner banner={data.banner} rounded={false} />
      <div className="content-wrapper">
        <section className="space-ptb about-us-inner">
          <div className="container">
            <div className="row justify-content-between">
              <div className="col-lg-7 mb-5 mb-lg-0">
                <div className="d-flex flex-column justify-content-between h-100">
                  <div className="section-title wow fadeInUp">
                    <span className="sub-title">{intro.subTitle}</span>
                    <h2 className="title">{intro.title}</h2>
                  </div>
                  <div className="row">
                    <div className="col-sm-12 mt-4 mt-sm-0 wow fadeInUp">
                      {(intro.paragraphs || []).map((p) => (
                        <p key={p.id} className="pb-0">{p.text}</p>
                      ))}
                    </div>
                  </div>
                  <div className="row mt-4">
                    {(intro.counters || []).map((c) => (
                      <div key={c.id} className="col-sm-6"><Counter c={c} /></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="col-sm-8 col-md-6 col-lg-5">
                <div className="about-img ps-xl-5">
                  {intro.image && <img className="img-fluid radius-20 wow pgsRightToLeft" src={asset(intro.image)} alt={intro.title} />}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-ptb our-mission-section bg-dark">
          <div className="container">
            <div className="row justify-content-between">
              <div className="col-lg-5 mb-5 mb-lg-0">
                <div className="about-img">
                  {mission.image && <img loading="lazy" className="img-fluid radius-20 wow pgsLeftToRight" src={asset(mission.image)} alt={mission.title} />}
                </div>
              </div>
              <div className="col-lg-7">
                <div className="section-title wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                  <span className="sub-title">{mission.subTitle}</span>
                  <h2 className="title">{mission.title}</h2>
                </div>
                <div className="icon-box-wrapper">
                  {(mission.items || []).map((m, i) => (
                    <div key={m.id} className="icon-box-item wow fadeInUp" data-wow-delay={`${0.1 + i * 0.25}s`} data-wow-duration="1500ms">
                      <div className="icon">{m.icon && <img loading="lazy" className="img-fluid" src={asset(m.icon)} alt="" />}</div>
                      <div className="content">
                        <h6 className="title">{m.title}</h6>
                        <p className="description">{m.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {data.showTestimonials && <Testimonials className="space-ptb" />}
        {data.showClients && <ClientLogos />}
      </div>
    </div>
  );
}
