import { boringnodePreset } from '@boringnode/tooling/oxlint';

export default boringnodePreset({
	react: true,
	ignorePatterns: [
		'**/.adonisjs/**',
		'**/build/**',
		'**/dist/**',
		'**/node_modules/**',
		'**/public/assets/**',
		'**/storybook-static/**',
		'**/tmp/**',
		'.agent/**',
		'.agents/**',
		'.claude/**',
		'.codex/**',
		'apps/web/types/db.ts',
	],
	settings: {
		react: {
			version: '19.3.1',
		},
	},
});
