// Simple accaund utility (JS) used by a lightweight test script.
function createAccount(username, email) {
  if (!username || typeof username !== 'string') {
    throw new Error('Invalid username');
  }
  if (!validateEmail(email)) {
    throw new Error('Invalid email');
  }
  return {
    id: `${username.toLowerCase()}_${Date.now()}`,
    username,
    email,
    createdAt: Date.now(),
  };
}

function validateEmail(email) {
  if (typeof email !== 'string') return false;
  // simple regex for demonstration purposes
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

module.exports = { createAccount, validateEmail };

