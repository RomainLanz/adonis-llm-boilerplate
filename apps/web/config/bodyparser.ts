import { defineConfig } from '@adonisjs/core/bodyparser';

const bodyParserConfig = defineConfig({
	/**
	 * Parse request bodies for these HTTP methods.
	 * Keep this aligned with methods that receive payloads in your routes.
	 */
	allowedMethods: ['POST', 'PUT', 'PATCH', 'DELETE'],

	/**
	 * Config for the "application/x-www-form-urlencoded"
	 * content-type parser.
	 */
	form: {
		/**
		 * Normalize empty string values to null.
		 */
		convertEmptyStringsToNull: true,

		/**
		 * Content types handled by the form parser.
		 */
		types: ['application/x-www-form-urlencoded'],
	},

	/**
	 * Config for the JSON parser.
	 */
	json: {
		/**
		 * Normalize empty string values to null.
		 */
		convertEmptyStringsToNull: true,

		/**
		 * Content types handled by the JSON parser.
		 */
		types: ['application/json', 'application/json-patch+json', 'application/vnd.api+json', 'application/csp-report'],
	},

	/**
	 * Config for the "multipart/form-data" content-type parser.
	 * File uploads are handled by the multipart parser.
	 */
	multipart: {
		/**
		 * Route patterns whose uploaded files are written to the system tmp directory, such as
		 * '/account/avatar'. Every other route leaves a multipart body unread, so a request cannot
		 * fill the disk before auth and the controller refuse it. A pattern must match
		 * `ctx.route.pattern` exactly: update it when an upload route moves.
		 */
		autoProcess: [],

		/**
		 * Normalize empty string values to null.
		 */
		convertEmptyStringsToNull: true,

		/**
		 * Routes where multipart processing is handled manually.
		 */
		processManually: [],

		/**
		 * Maximum accepted payload size for multipart requests. Raise it to the largest file
		 * an upload route takes.
		 */
		limit: '2mb',

		/**
		 * Content types handled by the multipart parser.
		 */
		types: ['multipart/form-data'],
	},
});

export default bodyParserConfig;
