const assert = require('assert');
const { createAccount, validateEmail } = require('../utils/accaund');

function runTests() {
  // validateEmail
  assert.strictEqual(validateEmail('user@example.com'), true, 'valid email failed');
  assert.strictEqual(validateEmail('bad-email'), false, 'invalid email passed');

  // createAccount happy path
  const acc = createAccount('TestUser', 'test@example.com');
  assert.ok(acc.id && acc.username === 'TestUser' && acc.email === 'test@example.com', 'createAccount returned unexpected object');

  // createAccount failure cases
  let threw = false;
  try {
    createAccount('', 'nope');
  } catch (err) {
    threw = true;
  }
  assert.ok(threw, 'createAccount should throw for invalid input');

  console.log('All accaund tests passed ✅');
}

runTests();

