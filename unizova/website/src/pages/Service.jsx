import { asset } from '../lib/api';
import { useApi, useSeo, useTheme } from '../lib/hooks';
import { Arrow, InnerBanner, Loader, PageEffect, ServiceCard, SmartLink, Testimonials } from '../components/ui';
import NotFound from './NotFound';

function ServicePage({ page }) {
  const ref = useTheme(true);
  useSeo(page);
  const { intro = {}, features = {}, process = {} } = page;
  const imgCols = Number(intro.imageColumns) === 6 ? 6 : 5;

  return (
    <div ref={ref}>
      <PageEffect />
      <InnerBanner banner={page.banner} />

      <div className="content-wrapper">
        <section className={`space-small-ptb service-destails-wrap ${intro.dark ? 'bg-dark' : ''}`}>
          <div className="container">
            <div className="row justify-content-between">
              <div className={`col-lg-${imgCols} mb-5 mb-lg-0`}>
                <div className="cover-img">
                  {intro.image && <img className="img-fluid radius-20 wow pgsLeftToRight" src={asset(intro.image)} alt={intro.title} />}
                </div>
              </div>
              <div className={`col-lg-${12 - imgCols}`}>
                <div className="section-title wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                  {intro.subTitle && <span className="sub-title">{intro.subTitle}</span>}
                  <h2 className="title">{intro.title}</h2>
                  {(intro.paragraphs || []).map((p) => (
                    <p key={p.id} className="description">{p.text}</p>
                  ))}
                  {intro.buttonText && (
                    <SmartLink className="btn" to={intro.buttonLink}>{intro.buttonText} <Arrow /></SmartLink>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {(features.items || []).length > 0 && (
          <section className="space-ptb">
            <div className="container">
              <div className="row justify-content-between">
                <div className="col-xxl-7 col-lg-9">
                  <div className="section-title mb-0 wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                    <h2 className="title mb-0">{features.title}</h2>
                  </div>
                </div>
              </div>
              <div className="row mt-4 mt-md-5">
                <div className="col-sm-12">
                  <div className={`services grid-wrapper grid-xl-${features.columns || 3} grid-lg-2 grid-xs-1`}>
                    {features.items.map((f, i) => (
                      <ServiceCard key={f.id} item={f} delay={0.1 * ((i % 3) + 1)} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {process.enabled && (process.steps || []).length > 0 && (
          <section className="space-ptb ellipse-bottom bg-dark">
            <div className="container">
              <div className="row justify-content-between">
                <div className="col-lg-6 col-xxl-5">
                  <div className="is-sticky" style={{ top: 100 }}>
                    <div className="section-title mb-0 wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                      <span className="sub-title">{process.subTitle}</span>
                      <h2 className="title">{process.title}</h2>
                      <p>{process.text}</p>
                      {process.buttonText && (
                        <SmartLink className="btn" to={process.buttonLink}>{process.buttonText} <Arrow /></SmartLink>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 mt-4 mt-md-5 mt-lg-0">
                  <div className="pgsel-process-slider-wrapper">
                    <div className="process-items">
                      {process.steps.map((s) => (
                        <div key={s.id} className="process-item wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
                          <span className="process-number" />
                          <h4 className="process-title">{s.title}</h4>
                          <p className="process-content">{s.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {page.showTestimonials && <Testimonials className="space-ptb" />}
      </div>
    </div>
  );
}

export default function Service({ slug }) {
  const { data, loading, error } = useApi(`/site-api/services/slug/${encodeURIComponent(slug)}`);
  if (loading) return <Loader />;
  if (error || !data) return <NotFound />;
  return <ServicePage key={data.id} page={data} />;
}
