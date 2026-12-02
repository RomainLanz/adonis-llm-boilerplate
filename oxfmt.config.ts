import { boringnodePreset } from '@boringnode/tooling/oxfmt';

export default boringnodePreset({
	ignorePatterns: [
		'**/.adonisjs/**',
		'**/build/**',
		'**/dist/**',
		'**/node_modules/**',
		'**/package.json',
		'**/public/assets/**',
		'**/storybook-static/**',
		'**/tmp/**',
		'.agent/**',
		'.agents/**',
		'.claude/**',
		'.codex/**',
		'apps/web/types/db.ts',
	],
	// `.editorconfig` sets indent_size = 4, which OXFmt would read as the tab width and use to re-wrap lines.
	tabWidth: 2,
});
