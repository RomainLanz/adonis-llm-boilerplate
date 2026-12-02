import { BaseCommand, args } from '@adonisjs/core/ace';
import string from '@adonisjs/core/helpers/string';

/**
 * Creates `database/migrations/<timestamp>_<name>.ts`. The timestamp orders the migration
 * after every existing one, so always create migrations with this command.
 */
export default class MakeMigration extends BaseCommand {
	static commandName = 'make:migration';
	static description = 'Create a new Kysely migration file';

	@args.string({ description: 'What the migration does, such as create_users_table' })
	declare name: string;

	async run() {
		const fileName = `${Date.now()}_${string.snakeCase(this.name)}.ts`;
		const codemods = await this.createCodemods();

		await codemods.makeUsingStub(this.app.commandsPath('stubs'), 'make/migration.stub', {
			migration: { fileName },
		});
	}
}
