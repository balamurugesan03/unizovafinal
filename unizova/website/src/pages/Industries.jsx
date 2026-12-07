import { asset } from '../lib/api';
import { useApi, useSeo, useTheme } from '../lib/hooks';
import { Arrow, ClientLogos, InnerBanner, Loader, PageEffect, SmartLink } from '../components/ui';
import NotFound from './NotFound';

export default function Industries() {
  const page = useApi('/site-api/content/industriesPage');
  const list = useApi('/site-api/collections/industries');
  const ready = !!page.data && !!list.data;
  const ref = useTheme(ready);
  useSeo(page.data);

  if (page.loading || list.loading) return <Loader />;
  if (!ready) return <NotFound />;
  const data = page.data;

  return (
    <div ref={ref}>
      <PageEffect />
      <InnerBanner banner={data.banner} rounded={false} />
      <div className="content-wrapper">
        <section className="space-ptb">
          <div className="container">
            <div className="row">
              <div className="col-md-12">
                <div className="infobox-wrapper grid-wrapper grid-xl-3 grid-lg-3 grid-md-2 grid-sm-2 grid-xs-1 mb-4 mb-sm-5">
                  {list.data.map((ind, i) => (
                    <div key={ind.id} className="infobox wow fadeInUp" data-wow-delay={`${Math.min(0.1 * (i + 1), 0.6)}s`} data-wow-duration="1500ms">
                      <div className="img-box">{ind.image && <img loading="lazy" src={asset(ind.image)} alt={ind.title} />}</div>
                      <div className="infobox-info">
                        <h5 className="infobox-title mb-0">{ind.title}</h5>
                        {ind.description && <p className="mt-2 mb-0">{ind.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
                {data.ctaText && (
                  <p className="m-0 text-center wow fadeInUp">
                    {data.ctaText}{' '}
                    <SmartLink className="btn-link" to={data.ctaLink}>
                      {data.ctaLinkText}
                      <Arrow color="#23a455" />
                    </SmartLink>
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
        {data.showClients && <ClientLogos />}
      </div>
    </div>
  );
}
