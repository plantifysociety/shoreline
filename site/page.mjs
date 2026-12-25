import { binder, lines } from './bind.mjs';

const GLOWS = ['#E3B96A', '#A8C498', '#7FB2CC'];
const host = (url) => (url ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** Fills index.html from content/page.json. */
export function render(document, data, options) {
	const b = binder(document, data, options);
	const { one, text, photo, link } = b;
	const items = (path) => b.value(path) ?? [];

	const bar = one('.ready-bar');
	link(bar, 'banner.link');
	text(one('strong', bar), 'banner.heading');
	text(one('.more', bar), 'banner.text');
	text(one('.go', bar), 'banner.linkLabel');

	const hero = one('.hero');
	photo(one('.photo', hero), 'hero.photo', 'hero.photoAlt');
	text(one('.eyebrow', hero), 'hero.eyebrow');
	b.lines(one('h1', hero), 'hero.heading');
	text(one('.hero-inner p', hero), 'hero.text');
	one('meta[name=description]').setAttribute('content', b.value('hero.text') ?? '');

	// The first story with a video is the one that plays, here and from the king tides photo.
	const clip = items('stories.items').find((s) => s?.video);

	const tides = one('.tides');
	text(one('.eyebrow', tides), 'tides.eyebrow');
	const dates = one('.tides-dates', tides);
	dates.replaceChildren(...lines(b.value('tides.dates')).flatMap((t, i) => {
		const span = document.createElement('span');
		span.textContent = t;
		return i ? [' ', span] : [span];
	}));
	b.mark(dates, 'tides.dates');
	text(one('.tides-note', tides), 'tides.note');
	const play = one('.levels-play', tides);
	photo(one('img', play), 'tides.photo', 'tides.photoAlt');
	const label = one('.play-label', play);
	label.firstChild.data = `▶ ${b.value('tides.playLabel') ?? ''} `;
	one('small', label).textContent = clip?.note ?? '';
	play.setAttribute('aria-label', `Play video: ${b.value('tides.playLabel') ?? ''} ${clip?.note ?? ''}`.trim());
	play.disabled = !clip;
	label.hidden = !clip;
	text(one('figcaption', tides), 'tides.caption');
	text(one('h2', tides), 'tides.levelsHeading');
	b.list(tides.querySelectorAll('.level-list li'), items('tides.levels'), (el, l, i) => {
		one('.num', el).firstChild.data = l.shown ?? '';
		text(one('strong', el), `tides.levels.${i}.title`);
		text(one('p', el), `tides.levels.${i}.text`);
	});
	text(one('.source', tides), 'tides.source');

	const storm = one('.storm');
	link(one('.storm-photo', storm), 'storm.link');
	photo(one('.storm-photo img', storm), 'storm.photo');
	text(one('.storm-tag', storm), 'storm.eyebrow');
	text(one('h2', storm), 'storm.heading');
	b.paragraphs(storm.querySelectorAll('.storm-copy > p:not([class])'), 'storm.text');
	link(one('.storm-go', storm), 'storm.link');
	text(one('.storm-go', storm), 'storm.linkLabel');

	const stories = one('.stories');
	text(one('.eyebrow', stories), 'stories.eyebrow');
	text(one('h2', stories), 'stories.heading');
	text(one('.sub', stories), 'stories.text');
	// The card with the player stays first in index.html, so a story with a video belongs first.
	b.list(stories.querySelectorAll('.tile'), items('stories.items'), (el, s, i) => {
		const at = `stories.items.${i}`;
		photo(one('.shot img', el), `${at}.photo`, `${at}.photoAlt`);
		if (i > 0) { el.classList.remove('has-clip'); el.querySelectorAll('video, .play-mark, .shot-play').forEach((x) => x.remove()); }
		text(one('.duration', el), `${at}.note`);
		text(one('h3', el), `${at}.title`);
		text(one('p', el), `${at}.text`);
	});
	if (clip) {
		one('.stories .shot video').setAttribute('src', b.src(clip.video));
		one('.stories .shot-play').setAttribute('aria-label', `Play ${clip.title}`);
		one('#kingTideClip video').setAttribute('src', b.src(clip.video));
		one('#kingTideClip').setAttribute('aria-label', clip.title);
	}

	const past = one('.recaps');
	text(one('.eyebrow', past), 'past.eyebrow');
	text(one('h2', past), 'past.heading');
	b.list(past.querySelectorAll('.tile'), items('past.items'), (el, w, i) => {
		const at = `past.items.${i}`;
		const img = one('.shot img', el);
		photo(img, `${at}.photo`, `${at}.photoAlt`);
		if (w.photoFocus) img.style.objectPosition = w.photoFocus;
		else img.removeAttribute('style');
		el.dataset.fill = b.src(w.photo);
		el.dataset.glow = GLOWS[i % GLOWS.length];
		text(one('.date', el), `${at}.date`);
		text(one('h3', el), `${at}.title`);
		text(one('p', el), `${at}.text`);
	});
	b.list(past.querySelectorAll('.recap-row'), items('past.earlier'), (el, w, i) => {
		text(one('.date', el), `past.earlier.${i}.date`);
		text(one('h3', el), `past.earlier.${i}.title`);
		text(one('p', el), `past.earlier.${i}.text`);
	});

	const guide = one('.guide');
	photo(one('.guide-lead', guide), 'guide.photo', 'guide.photoAlt');
	text(one('.eyebrow', guide), 'guide.eyebrow');
	b.lines(one('h2', guide), 'guide.heading');
	b.paragraphs(guide.querySelectorAll('p'), 'guide.text');
	link(one('.button', guide), 'guide.link');
	text(one('.button', guide), 'guide.linkLabel');
	b.list(guide.querySelectorAll('.guide-pages a'), items('guide.pages'), (el, g, i) => {
		el.setAttribute('href', b.src(g.photo));
		photo(one('img', el), `guide.pages.${i}.photo`, `guide.pages.${i}.photoAlt`);
		text(one('span', el), `guide.pages.${i}.title`);
	});
	link(one('footer .links a'), 'guide.link');

	const levee = one('.levee');
	text(one('.eyebrow', levee), 'levee.eyebrow');
	b.lines(one('h2', levee), 'levee.heading');
	b.paragraphs(levee.querySelectorAll('p'), 'levee.text');
	link(one('.text-link', levee), 'levee.link');
	text(one('.text-link', levee), 'levee.linkLabel');
	photo(one('figure img', levee), 'levee.photo', 'levee.photoAlt');
	text(one('figcaption', levee), 'levee.caption');

	const role = one('.role');
	text(one('.eyebrow', role), 'role.eyebrow');
	b.lines(one('h2', role), 'role.heading');
	b.paragraphs(role.querySelectorAll('.intro > div:first-child > p'), 'role.text');
	b.list(role.querySelectorAll('ul li'), items('role.points'), (el, t) => { text(el, 'role.points', t); });
	photo(one('.map img', role), 'role.photo', 'role.photoAlt');
	text(one('.map-copy h3', role), 'role.mapHeading');
	text(one('.map-copy p', role), 'role.caption');
	link(one('.map-copy a', role), 'role.link');
	text(one('.map-copy a', role), 'role.linkLabel');

	const partners = one('.partners');
	text(one('.eyebrow', partners), 'partners.eyebrow');
	text(one('h2', partners), 'partners.heading');
	text(one('.sub', partners), 'partners.text');
	b.list(partners.querySelectorAll('.partner'), items('partners.items'), (el, p, i) => {
		const at = `partners.items.${i}`;
		el.style.setProperty('--i', i);
		photo(one('.float img', el), `${at}.photo`);
		photo(one('.refl img', el), `${at}.photo`);
		text(one('h3', el), `${at}.title`);
		text(one('p', el), `${at}.text`);
		link(one('a', el), `${at}.link`);
		text(one('a', el), `${at}.link`, `${host(p.link)} ↗`);
	});

	const closing = one('.capture');
	text(one('h2', closing), 'closing.heading');
	text(one('p', closing), 'closing.text');
	link(one('.button', closing), 'closing.link');
	text(one('.button', closing), 'closing.linkLabel');
}
