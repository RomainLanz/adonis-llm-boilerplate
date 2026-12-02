import { defineConfig } from '@adonisjs/core/http';
import app from '@adonisjs/core/services/app';
import env from '#start/env';

/**
 * The app URL can be used in various places where you want to create absolute
 * URLs to your application. For example, when sending emails, images should
 * use absolute URLs.
 */
export const appUrl = env.get('APP_URL');

/**
 * The configuration settings used by the HTTP server
 */
export const http = defineConfig({
	/**
	 * Generate a unique request id for each incoming request.
	 * Useful to correlate logs and debug a request flow.
	 */
	generateRequestId: true,

	/**
	 * Proxies trusted to set X-Forwarded-For, in proxy-addr syntax (comma-separated).
	 * `request.ip()` relies on it, so list every reverse proxy in front of the application.
	 */
	trustProxy: env.get('TRUSTED_PROXIES', 'loopback'),

	/**
	 * Allow HTTP method spoofing via the "_method" form/query parameter.
	 * This lets HTML forms target PUT/PATCH/DELETE routes while still
	 * submitting with POST.
	 */
	allowMethodSpoofing: false,

	/**
	 * Enabling async local storage will let you access HTTP context
	 * from anywhere inside your application.
	 */
	useAsyncLocalStorage: false,

	/**
	 * Match routes with a segment tree instead of scanning every route in order.
	 * Precedence stays the registration order, so the first matching route still wins.
	 */
	router: {
		matcher: 'tree',
	},

	/**
	 * Redirect configuration controls the behavior of
	 * response.redirect().back() and query string forwarding.
	 */
	redirect: {
		/**
		 * Redirects carry only the query string they set with withQs(). Forwarding it
		 * by default copies secrets such as OAuth authorization codes into the next URL,
		 * including redirects made by middleware before a controller runs.
		 */
		forwardQueryString: false,
	},

	/**
	 * Manage cookies configuration. The settings for the session id cookie are
	 * defined inside the "config/session.ts" file.
	 */
	cookie: {
		/**
		 * Restrict the cookie to a specific domain.
		 * Keep empty to use the current host.
		 */
		domain: '',

		/**
		 * Restrict the cookie to a URL path. '/' means all routes.
		 */
		path: '/',

		/**
		 * Default lifetime for cookies managed by the HTTP layer.
		 */
		maxAge: '2h',

		/**
		 * Prevent JavaScript access to the cookie in the browser.
		 */
		httpOnly: true,

		/**
		 * Send cookies only over HTTPS in production.
		 */
		secure: app.inProduction,

		/**
		 * Cross-site policy for cookie sending.
		 */
		sameSite: 'lax',
	},
});
