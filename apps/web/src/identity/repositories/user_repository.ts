import { inject } from '@adonisjs/core';
import { sql, type Selectable } from 'kysely';
import { err, ok, type Result } from '#core/result';
import { EmailAddress } from '#identity/domain/email_address';
import { User } from '#identity/domain/user';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { Users } from '#types/db';

const userColumns = ['id', 'name', 'email', 'password', 'created_at', 'updated_at'] as const;

type UserRecord = Pick<Selectable<Users>, (typeof userColumns)[number]>;

interface CreateUserPayload {
	id: UserIdentifier;
	name: string | null;
	email: EmailAddress;
	passwordHash: string;
}

export interface CreateUserError {
	type: 'email_already_taken';
}

/**
 * Thrown when a `users` row no longer satisfies the invariants of `User`, such as an email
 * address that `EmailAddress` refuses. It means corrupted data, not a business outcome.
 */
export class InvalidPersistedUserError extends Error {
	constructor(readonly userId: string) {
		super(`User "${userId}" has an invalid persisted email address`);
		this.name = 'InvalidPersistedUserError';
	}
}

@inject()
export class UserRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * Inserts the user, or returns `email_already_taken` when `users_email_unique` already holds the
	 * address. The conflict is skipped instead of raised, so it does not abort the caller's transaction.
	 */
	async createUser(payload: CreateUserPayload): Promise<Result<User, CreateUserError>> {
		const record = await this.transactions
			.currentDatabase()
			.insertInto('users')
			.values({
				id: payload.id.toString(),
				name: payload.name,
				email: payload.email.toString(),
				password: payload.passwordHash,
				updated_at: null,
			})
			.onConflict((conflict) => conflict.expression(sql`lower(email)`).doNothing())
			.returning(userColumns)
			.executeTakeFirst();

		if (!record) {
			return err({ type: 'email_already_taken' });
		}

		return ok(this.#toDomain(record));
	}

	async findUserByEmail(email: EmailAddress) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select(userColumns)
			.where('email', '=', email.toString())
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	async findUserById(id: string) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select(userColumns)
			.where('id', '=', id)
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	#toDomain(record: UserRecord) {
		const email = EmailAddress.create(record.email);

		if (!email.ok) {
			throw new InvalidPersistedUserError(record.id);
		}

		return User.create({
			id: UserIdentifier.fromString(record.id),
			name: record.name,
			email: email.value,
			passwordHash: record.password,
			createdAt: record.created_at,
			updatedAt: record.updated_at,
		});
	}
}
