import Joi from 'joi';
import { expect } from 'chai';
import { getTestUser } from '../../config/environment.js';
import { postLogin } from '../../endpoints/auth/login.js';
import { createAuthPayload } from '../../test-data/requests/auth.payloads.js';
import { authErrorResponses } from '../../test-data/responses/expected/auth.responses.js';
import { loginResponseSchema } from '../../test-data/responses/schemas/auth.schemas.js';

describe('Login', function () {
  it('returns a token for valid credentials', async function () {
    const response = await postLogin(createAuthPayload(getTestUser()));

    expect(response.status).to.equal(200);
    Joi.assert(response.body, loginResponseSchema);
  });

  it('rejects invalid credentials', async function () {
    const response = await postLogin(
      createAuthPayload({
        email: 'unknown.user@example.com',
        password: 'invalid-password',
      }),
    );

    expect(response.status).to.equal(400);
    expect(response.body).to.deep.equal(authErrorResponses.invalidCredentials);
  });

  it('requires an email', async function () {
    const { password } = getTestUser();
    const response = await postLogin(createAuthPayload({ password }));

    expect(response.status).to.equal(400);
    expect(response.body).to.deep.equal(authErrorResponses.missingEmail);
  });

  it('requires a password', async function () {
    const { email } = getTestUser();
    const response = await postLogin(createAuthPayload({ email }));

    expect(response.status).to.equal(400);
    expect(response.body).to.deep.equal(authErrorResponses.missingPassword);
  });
});
