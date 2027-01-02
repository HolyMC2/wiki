import { reactive } from 'vue';

export const routeProgress = reactive({
	active: false,
	progress: 0,
});

let trickleTimer;
let hideTimer;

function clearTimers() {
	if (trickleTimer) {
		clearTimeout(trickleTimer);
		trickleTimer = undefined;
	}
	if (hideTimer) {
		clearTimeout(hideTimer);
		hideTimer = undefined;
	}
}

export function prefersReducedMotion() {
	if (
		typeof window === 'undefined' ||
		typeof window.matchMedia !== 'function'
	) {
		return false;
	}
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function haptic(pattern = 10) {
	if (prefersReducedMotion()) return false;
	const nav = typeof navigator !== 'undefined' ? navigator : undefined;
	if (!nav || typeof nav.vibrate !== 'function') return false;
	try {
		return Boolean(nav.vibrate(pattern));
	} catch {
		return false;
	}
}

export function triggerShake(el) {
	if (typeof HTMLElement === 'undefined' || !(el instanceof HTMLElement)) {
		return;
	}
	haptic([24, 36, 24]);
	if (prefersReducedMotion()) return;
	el.classList.remove('muelle-shake');
	void el.offsetWidth;
	el.classList.add('muelle-shake');
	const clear = () => el.classList.remove('muelle-shake');
	el.addEventListener('animationend', clear, { once: true });
	setTimeout(clear, 450);
}

function scheduleTrickle() {
	trickleTimer = setTimeout(() => {
		if (!routeProgress.active) return;
		if (
			typeof document === 'undefined' ||
			document.visibilityState !== 'hidden'
		) {
			const remaining = 0.9 - routeProgress.progress;
			if (remaining > 0.01) {
				routeProgress.progress = Math.min(
					0.9,
					routeProgress.progress + remaining * 0.22,
				);
			}
		}
		scheduleTrickle();
	}, 180);
}

export function startRouteProgress() {
	clearTimers();
	routeProgress.active = true;
	routeProgress.progress = 0.16;
	scheduleTrickle();
}

export function finishRouteProgress() {
	clearTimers();
	if (!routeProgress.active) return;
	routeProgress.progress = 1;
	hideTimer = setTimeout(() => {
		routeProgress.active = false;
		routeProgress.progress = 0;
	}, 240);
}

export function installWikiPremiumUx(router) {
	if (router) {
		router.beforeEach((to, from) => {
			if (to.path !== from.path) startRouteProgress();
		});
		router.afterEach(() => finishRouteProgress());
		router.onError(() => finishRouteProgress());
	}

	if (typeof document === 'undefined' || typeof window === 'undefined') return;

	document.addEventListener(
		'invalid',
		(ev) => {
			if (
				typeof HTMLElement !== 'undefined' &&
				ev.target instanceof HTMLElement
			) {
				triggerShake(ev.target);
			}
		},
		true,
	);

	document.addEventListener(
		'change',
		(ev) => {
			if (
				ev.target?.matches?.(
					'input[type="checkbox"], input[type="radio"], [role="switch"]',
				)
			) {
				haptic(8);
			}
		},
		{ passive: true },
	);

	if (
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(pointer: fine)').matches &&
		!prefersReducedMotion()
	) {
		let raf = 0;
		let last = null;
		const paint = () => {
			raf = 0;
			if (!last) return;
			const target = last.target?.closest?.(
				'.wiki-card, .bg-surface-white, article',
			);
			if (!target) return;
			const r = target.getBoundingClientRect();
			target.style.setProperty(
				'--mx',
				`${Math.round(last.clientX - r.left)}px`,
			);
			target.style.setProperty('--my', `${Math.round(last.clientY - r.top)}px`);
		};
		document.addEventListener(
			'pointermove',
			(ev) => {
				last = ev;
				if (!raf && typeof requestAnimationFrame === 'function') {
					raf = requestAnimationFrame(paint);
				}
			},
			{ passive: true },
		);
	}
}
