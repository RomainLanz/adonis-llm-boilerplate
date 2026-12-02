import { test } from '@japa/runner';
import { db } from '#shared/services/db';
import { truncateDatabase } from '#tests/database_test_utils';

const form = {
	name: 'Ada Lovelace',
	email: 'ada@example.com',
	password: 'a-secure-password',
	passwordConfirmation: 'a-secure-password',
};

test.group('Register user', (group) => {
	group.each.setup(() => truncateDatabase());

	test('creates the account and signs the user in', async ({ client }) => {
		const response = await client.post('/signup').form(form);

		response.assertStatus(302);
		response.assertHeader('location', '/');

		const account = await client.get('/account').withSession(response.session());

		account.assertStatus(200);
	});

	test('refuses an email already taken in another case', async ({ client, assert }) => {
		await client.post('/signup').form(form);

		const response = await client
			.post('/signup')
			.header('referer', '/signup')
			.form({ ...form, email: 'ADA@example.com' });

		response.assertStatus(302);
		response.assertHeader('location', '/signup');
		response.assertFlashMessage('error', 'An account already exists for this email');

		const users = await db.selectFrom('users').select('email').execute();

		assert.deepEqual(users, [{ email: 'ada@example.com' }]);
	});
});
