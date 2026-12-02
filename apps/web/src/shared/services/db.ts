import app from '@adonisjs/core/services/app';
import logger from '@adonisjs/core/services/logger';
import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';
import env from '#start/env';
import type { DB } from '#types/db';

const environment = app.getEnvironment();

const pool = new pg.Pool({
	connectionString: env.get('DATABASE_URL').release(),
	// Each process opens its own pool, so the web server and the console commands share `max_connections`.
	max: env.get('DATABASE_POOL_SIZE', 20),
	// Probes a connection waiting for an answer, so a dropped network path fails the query instead of leaving it
	// pending, with its transaction open on PostgreSQL, until something else closes the socket.
	keepAlive: true,
	keepAliveInitialDelayMillis: 10_000,
	// Names the sessions in `pg_stat_activity`: `app web`, or the Ace command, such as `app migrate`.
	application_name: environment === 'console' ? `app ${process.argv[2] ?? 'console'}` : `app ${environment}`,
	// A request waiting too long for a lock fails with an error instead of hanging, and PostgreSQL ends a transaction
	// a request left open instead of holding its locks until the connection closes. Console commands stay unbounded.
	...(environment === 'web' && { lock_timeout: 20_000, idle_in_transaction_session_timeout: 5 * 60_000 }),
});

// An idle connection fails when PostgreSQL restarts or the network drops. The pool removes it,
// but without a listener Node treats the 'error' event as unhandled and stops the process.
pool.on('error', (error) => {
	logger.error({ err: error }, 'Unexpected error on idle PostgreSQL connection');
});

// The pool listens only while a connection is idle. This listener covers a connection in use: its query or
// transaction fails with the error, and the pool drops the connection when it is released.
pool.on('connect', (client) => {
	client.on('error', (error) => {
		logger.error({ err: error }, 'PostgreSQL connection failed while in use');
	});
});

export const db = new Kysely<DB>({
	dialect: new PostgresDialect({ pool }),
	log(event) {
		if (app.inProduction || event.level !== 'query') {
			return;
		}

		logger.debug({ duration: event.queryDurationMillis, sql: event.query.sql }, 'database query');
	},
});

app.terminating(() => db.destroy());
