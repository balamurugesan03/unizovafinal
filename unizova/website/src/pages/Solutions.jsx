import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '../lib/api';
import { useSeo, useTheme } from '../lib/hooks';
import { SOLUTIONS, SOLUTIONS_PAGE } from '../lib/solutions';
import { Arrow, ClientLogos, InnerBanner, PageEffect, SmartLink } from '../components/ui';
import { ContactForm } from './Contact';

// The app is drawn at desktop size and scaled down to fit the card, so it looks like a screenshot.
const FRAME_W = 1366;
const FRAME_H = 854;

function LivePreview({ item, onEnquire }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);
  // Some apps only allow being framed by unizova.com itself. Load those by path, so the request
  // stays on the same site: unizova.com in production, the Vite proxy on localhost.
  const [canFrame, setCanFrame] = useState(true);
  const appUrl = new URL(item.url);
  const frameSrc = item.sameOriginOnly ? appUrl.pathname + appUrl.search : item.url;

  useEffect(() => {
    const { origin, hostname } = window.location;
    const local = hostname === 'localhost' || hostname === '127.0.0.1';
    setCanFrame(!item.sameOriginOnly || origin === appUrl.origin || local);
  }, [item]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / FRAME_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <button type="button" className="solution-preview" onClick={onEnquire} aria-label={`Enquire for a live demo of ${item.name}`}>
      <div className="solution-browser-bar">
        <span /><span /><span />
        <div className="solution-url">{item.url.replace(/^https?:\/\//, '')}</div>
      </div>
      <div className="solution-screen" ref={boxRef}>
        {item.image && <img loading="lazy" src={asset(item.image)} alt={`${item.name} preview`} width={FRAME_W} height={FRAME_H} />}
        {!item.image && !canFrame && (
          <div className="solution-placeholder">
            <strong>{item.name}</strong>
            <span>{item.title}</span>
          </div>
        )}
        {!item.image && canFrame && !loaded && <div className="solution-loading">Loading preview…</div>}
        {!item.image && canFrame && scale > 0 && (
          <iframe
            src={frameSrc}
            title={`${item.name} preview`}
            loading="lazy"
            tabIndex={-1}
            scrolling="no"
            onLoad={() => setLoaded(true)}
            style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})` }}
          />
        )}
        <div className="solution-overlay">
          <span>Enquire for Live Demo</span>
        </div>
      </div>
    </button>
  );
}

const CSS = `
.solution-item { margin-bottom: 70px; }
.solution-item:last-child { margin-bottom: 0; }
.solution-preview { display: block; width: 100%; padding: 0; text-align: left; cursor: pointer; border-radius: 14px; overflow: hidden; background: #fff;
  box-shadow: 0 20px 50px rgba(0,0,0,.12); border: 1px solid #e8e8e8; transition: transform .3s, box-shadow .3s; }
.solution-preview:hover { transform: translateY(-6px); box-shadow: 0 28px 60px rgba(0,0,0,.18); }
.solution-browser-bar { display: flex; align-items: center; gap: 6px; padding: 10px 14px; background: #f3f4f6; border-bottom: 1px solid #e5e7eb; }
.solution-browser-bar > span { width: 11px; height: 11px; border-radius: 50%; background: #ff5f57; flex: none; }
.solution-browser-bar > span:nth-child(2) { background: #febc2e; }
.solution-browser-bar > span:nth-child(3) { background: #28c840; }
.solution-url { margin-left: 10px; flex: 1; min-width: 0; background: #fff; border-radius: 6px; padding: 3px 10px;
  font-size: 12px; color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.solution-screen { position: relative; aspect-ratio: ${FRAME_W} / ${FRAME_H}; overflow: hidden; background: #f9fafb; }
.solution-screen iframe { position: absolute; top: 0; left: 0; border: 0; transform-origin: 0 0; pointer-events: none; }
.solution-screen img { display: block; width: 100%; height: 100%; object-fit: cover; }
.solution-placeholder { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; text-align: center; padding: 20px; color: #fff; background: linear-gradient(135deg, #23a455, #0f5132); }
.solution-placeholder strong { font-size: 30px; }
.solution-placeholder span { opacity: .85; }
.solution-loading { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #9ca3af; font-size: 14px; }
.solution-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  background: rgba(17,24,39,.45); opacity: 0; transition: opacity .3s; }
.solution-overlay span { background: #23a455; color: #fff; padding: 10px 22px; border-radius: 30px; font-weight: 600; }
.solution-preview:hover .solution-overlay { opacity: 1; }
.solution-tag { display: inline-block; background: rgba(35,164,85,.1); color: #23a455; font-weight: 600;
  padding: 4px 14px; border-radius: 20px; font-size: 14px; margin-bottom: 12px; }
.solution-features { list-style: none; padding: 0; margin: 20px 0 28px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; }
.solution-features li { position: relative; padding-left: 24px; }
.solution-features li:before { content: '✓'; position: absolute; left: 0; color: #23a455; font-weight: 700; }
@media (max-width: 575px) { .solution-features { grid-template-columns: 1fr; } }
.enquiry-backdrop { position: fixed; inset: 0; z-index: 9999; background: rgba(17,24,39,.6); display: flex;
  align-items: center; justify-content: center; padding: 20px; overflow-y: auto; }
.enquiry-modal { position: relative; width: 100%; max-width: 640px; background: #fff; border-radius: 14px;
  padding: 36px 32px 28px; box-shadow: 0 30px 70px rgba(0,0,0,.3); margin: auto; }
.enquiry-modal .title { margin-bottom: 6px; }
.enquiry-modal p { margin-bottom: 22px; }
.enquiry-close { position: absolute; top: 12px; right: 14px; width: 36px; height: 36px; border: 0; border-radius: 50%;
  background: #f3f4f6; font-size: 22px; line-height: 1; cursor: pointer; }
.enquiry-close:hover { background: #e5e7eb; }
@media (max-width: 575px) { .enquiry-modal { padding: 30px 18px 20px; } }
`;

function EnquiryModal({ item, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="enquiry-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
        <button type="button" className="enquiry-close" onClick={onClose} aria-label="Close">&times;</button>
        <span className="solution-tag">{item.name}</span>
        <h3 className="title" id="enquiry-title">Enquire for Live Demo</h3>
        <p>Share your details and our team will contact you to set up a live demo of {item.title}.</p>
        <ContactForm
          key={item.id}
          className=""
          source={`Solutions page: ${item.name} live demo`}
          message={`I would like a live demo of ${item.name} (${item.title}).`}
        />
      </div>
    </div>
  );
}

export default function Solutions() {
  const ref = useTheme(true);
  useSeo(SOLUTIONS_PAGE);
  const [enquiry, setEnquiry] = useState(null);
  const closeEnquiry = useCallback(() => setEnquiry(null), []);

  return (
    <div ref={ref}>
      <style>{CSS}</style>
      <PageEffect />
      <InnerBanner banner={SOLUTIONS_PAGE.banner} rounded={false} />
      <div className="content-wrapper">
        <section className="space-ptb">
          <div className="container">
            {SOLUTIONS.map((item, i) => {
              const flip = i % 2 === 1;
              return (
                <div key={item.id} className="row align-items-center solution-item">
                  <div className={`col-lg-7 mb-4 mb-lg-0 wow fadeInUp ${flip ? 'order-lg-2' : ''}`} data-wow-duration="1500ms">
                    <LivePreview item={item} onEnquire={() => setEnquiry(item)} />
                  </div>
                  <div className={`col-lg-5 wow fadeInUp ${flip ? 'order-lg-1 pe-lg-5' : 'ps-lg-5'}`} data-wow-duration="1500ms">
                    <span className="solution-tag">{item.name}</span>
                    <h2 className="title">{item.title}</h2>
                    <p className="mb-0">{item.description}</p>
                    <ul className="solution-features">
                      {item.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                    <div className="d-flex flex-wrap gap-3">
                      <button type="button" className="btn" onClick={() => setEnquiry(item)}>
                        Enquire for Live Demo <Arrow />
                      </button>
                      <SmartLink className="btn-link align-self-center" to="/contact-us">
                        Ask about {item.name}
                        <Arrow color="#23a455" />
                      </SmartLink>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <ClientLogos />
      </div>
      {enquiry && <EnquiryModal item={enquiry} onClose={closeEnquiry} />}
    </div>
  );
}
