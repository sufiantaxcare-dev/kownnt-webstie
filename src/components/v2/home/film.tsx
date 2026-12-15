// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.
import { site } from '@/content/site';

export function Film(): React.JSX.Element {
  return (
    <section className="sec film" id="film" aria-labelledby="h-film">
        <div className="film-dark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div className="wrap">
          <div className="sec-head center">
            <span className="eyebrow" data-rv="">The film</span>
            <h2 className="h1 split" id="h-film" data-split="">See kownt.ai at work. <span className="mute">In under two minutes.</span></h2>
          </div>
          <div className="film-stage">
            <canvas className="film-amb" width="48" height="27" aria-hidden="true"></canvas>
            <div className="film-frame" data-state="poster">
              <div className="film-poster">
                <img src="/img/film-poster.jpg" alt="" width="1280" height="720" />
                <video className="film-loop" src="/img/film-loop.mp4" muted loop playsInline preload="none" aria-hidden="true"></video>
                <div className="film-copy">
                  <p className="film-title" aria-label="Sound familiar?"></p>
                  <p className="film-cap">A small bakery, a busy week, and books that sort themselves.</p>
                </div>
                <button type="button" className="film-play" aria-label="Play the kownt.ai film, 1 minute 46 seconds"><span className="disc"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" /></svg></span><span className="lbl">Watch the film <small>1:46</small></span></button>
                <div className="film-cursor" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" /></svg><span>Play</span></div>
              </div>
              <div className="film-player"></div>
              <div className="film-paused" role="status"><span className="pdot" aria-hidden="true"></span><span>Paused at <b className="ptime">0:00</b> · <em className="pscene">Sound familiar?</em></span><a className="btn btn-primary" href={site.getStartedUrl}>Start free trial</a></div>
              <div className="film-end">
                <svg width="44" height="44" aria-hidden="true"><use href="#logo" /></svg>
                <h3>That’s kownt.ai. Your books, sorted.</h3>
                <p>Free for 30 days. No card needed.</p>
                <div className="film-end-cta"><a className="btn btn-light" href={site.getStartedUrl}>Start free trial <svg className="ico"><use href="#i-arrow" /></svg></a><button type="button" className="film-again"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>Watch again</button></div>
              </div>
            </div>
          </div>
          <div className="film-bar">
            <div className="film-ch" role="group" aria-label="Jump to a scene">
              <button type="button" data-t="0"><span className="th"><img src="/img/film-s0.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>0:00</b>Sound familiar?</span></button>
              <button type="button" data-t="28"><span className="th"><img src="/img/film-s1.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>0:28</b>Snap a receipt</span></button>
              <button type="button" data-t="36"><span className="th"><img src="/img/film-s2.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>0:36</b>Your bank, sorted</span></button>
              <button type="button" data-t="44"><span className="th"><img src="/img/film-s3.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>0:44</b>Get paid</span></button>
              <button type="button" data-t="52"><span className="th"><img src="/img/film-s4.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>0:52</b>VAT, ready</span></button>
              <button type="button" data-t="65"><span className="th"><img src="/img/film-s5.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>1:05</b>Admin, handled</span></button>
              <button type="button" data-t="85"><span className="th"><img src="/img/film-s6.jpg" alt="" width="384" height="216" /></span><span className="sp" aria-hidden="true"></span><span className="meta"><b>1:25</b>Just ask</span></button>
            </div>
            <a className="film-yt" href="https://www.youtube.com/watch?v=9zWEuTOdCv8" rel="noopener" target="_blank">Watch on YouTube <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
  );
}
