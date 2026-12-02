import fs from 'node:fs/promises';
import path from 'node:path';
import app from '@adonisjs/core/services/app';
import { sql } from 'kysely';
import { Migrator } from 'kysely/migration';
import { FileMigrationProvider } from '#shared/file_migration_provider';
import { db } from '#shared/services/db';

/**
 * Runs the pending migrations on the test database. The test runner calls it once, before the suites.
 */
export async function migrateDatabase() {
	const migrator = new Migrator({
		db,
		allowUnorderedMigrations: true,
		provider: new FileMigrationProvider({ fs, path, migrationFolder: app.migrationsPath() }),
	});

	const { error } = await migrator.migrateToLatest();

	if (error) {
		throw error;
	}
}

/**
 * Empties every application table and restarts its sequences, so each test starts on an empty database.
 * Call it in the `group.each.setup` of a group that writes to the database.
 */
export async function truncateDatabase() {
	const { rows } = await sql<{ name: string }>`
		SELECT tablename AS name
		FROM pg_tables
		WHERE schemaname = 'public'
			AND tablename NOT IN ('kysely_migration', 'kysely_migration_lock')
	`.execute(db);

	if (rows.length === 0) {
		return;
	}

	const tables = rows.map((table) => `public."${table.name}"`).join(', ');

	await sql.raw(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`).execute(db);
}
