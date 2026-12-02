import { defineConfig } from '@adonisjs/inertia';

const inertiaConfig = defineConfig({
	/**
	 * Encrypt the page props kept in browser history. The guest pages clear the history key,
	 * so after logout the back button cannot show pages of the previous session.
	 */
	encryptHistory: true,

	/**
	 * Server-side rendering options.
	 */
	ssr: {
		/**
		 * Toggle SSR mode for Inertia pages.
		 */
		enabled: false,

		/**
		 * Entry file used by the SSR server build.
		 */
		entrypoint: 'inertia/ssr.tsx',
	},
});

export default inertiaConfig;
