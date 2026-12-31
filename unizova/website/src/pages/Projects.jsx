import { asset } from '../lib/api';
import { useSeo, useTheme } from '../lib/hooks';
import { PROJECTS, PROJECTS_PAGE } from '../lib/projects';
import { InnerBanner, PageEffect } from '../components/ui';

const CSS = `
.work-item { min-width: 0; }
.work-img { aspect-ratio: 1559 / 659; border-radius: 14px; overflow: hidden; background: #f3f4f6; }
.work-img img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .5s; }
.work-item:hover .work-img img { transform: scale(1.04); }
.work-placeholder { display: flex; align-items: center; justify-content: center; height: 100%; padding: 20px; text-align: center;
  color: #fff; font-size: 30px; font-weight: 600; background: linear-gradient(135deg, #23a455, #0f5132); }
.work-item h3 { font-size: 24px; margin: 16px 0 0; }
@media (max-width: 575px) { .work-item h3 { font-size: 20px; margin-top: 12px; } .work-placeholder { font-size: 22px; } }
`;

export default function Projects() {
  const ref = useTheme(true);
  useSeo(PROJECTS_PAGE);

  return (
    <div ref={ref}>
      <style>{CSS}</style>
      <PageEffect />
      <InnerBanner banner={PROJECTS_PAGE.banner} />
      <div className="content-wrapper">
        <section className="space-ptb">
          <div className="container-fluid">
            <div className="section-title text-center wow fadeInUp" data-wow-delay="0.1s" data-wow-duration="1500ms">
              <span className="sub-title">[ Our Works ]</span>
              <h2 className="title mb-0">Crafting Digital Excellence</h2>
            </div>
            <div className="grid-wrapper grid-xl-2 grid-lg-2 grid-md-2 grid-sm-2 grid-xs-1">
              {PROJECTS.map((p, i) => (
                <div key={p.id} className="work-item wow fadeInUp" data-wow-delay={i % 2 ? '0.2s' : '0.1s'} data-wow-duration="1500ms">
                  <div className="work-img">
                    {p.image ? (
                      <img loading="lazy" src={asset(p.image)} alt={`${p.name} project`} width="1559" height="659" />
                    ) : (
                      <div className="work-placeholder" aria-hidden="true">{p.name}</div>
                    )}
                  </div>
                  <h3>{p.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
