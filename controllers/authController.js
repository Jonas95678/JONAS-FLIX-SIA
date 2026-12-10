const getWebApiKey = (res) => {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      success: false,
      message: 'Firebase Web API key is not configured. Add FIREBASE_WEB_API_KEY to your .env file.'
    });
    return null;
  }
  return apiKey;
};

const firebaseAuthError = (res, data, fallbackMessage) => {
  const code = data?.error?.message || 'FIREBASE_AUTH_ERROR';
  const messageMap = {
    EMAIL_EXISTS: 'This email address is already registered.',
    EMAIL_NOT_FOUND: 'No account exists with this email address.',
    INVALID_PASSWORD: 'The password is incorrect.',
    INVALID_LOGIN_CREDENTIALS: 'The email or password is incorrect.',
    INVALID_EMAIL: 'Please provide a valid email address.',
    WEAK_PASSWORD: 'Password must be at least 6 characters long.',
    USER_DISABLED: 'This account has been disabled.',
    EXPIRED_OOB_CODE: 'The supplied authentication code has expired.'
  };
  const status = code === 'EMAIL_EXISTS' ? 409
    : ['EMAIL_NOT_FOUND', 'INVALID_PASSWORD', 'INVALID_LOGIN_CREDENTIALS', 'USER_DISABLED'].includes(code) ? 401
    : 400;
  return res.status(status).json({
    success: false,
    message: messageMap[code] || (fallbackMessage || code.replaceAll('_', ' '))
  });
};

// POST /api/auth/register — create a Firebase Authentication account.
const registerUser = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const apiKey = getWebApiKey(res);
  if (!apiKey) return;

  try {
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true })
    });
    const data = await response.json();
    if (!response.ok) return firebaseAuthError(res, data);

    return res.status(201).json({
      success: true,
      message: 'Firebase user created successfully.',
      uid: data.localId,
      email: data.email,
      token: data.idToken,
      idToken: data.idToken,
      refreshToken: data.refreshToken,
      expiresIn: data.expiresIn
    });
  } catch (error) {
    console.error('Firebase registration error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to create Firebase user.' });
  }
};

// POST /api/auth/login — sign in an existing Firebase Authentication account.
const loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const apiKey = getWebApiKey(res);
  if (!apiKey) return;

  try {
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true })
    });
    const data = await response.json();
    if (!response.ok) return firebaseAuthError(res, data, 'Unable to sign in.');

    return res.status(200).json({
      success: true,
      message: 'Login successful. Use the ID token as your Bearer token.',
      uid: data.localId,
      email: data.email,
      token: data.idToken,
      idToken: data.idToken,
      refreshToken: data.refreshToken,
      expiresIn: data.expiresIn
    });
  } catch (error) {
    console.error('Firebase login error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to sign in.' });
  }
};

// POST /api/auth/refresh — exchange a Firebase refresh token for a fresh ID token.
const refreshIdToken = async (req, res) => {
  const { refreshToken } = req.body || {};
  if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
    return res.status(400).json({ success: false, message: 'refreshToken is required.' });
  }

  const apiKey = getWebApiKey(res);
  if (!apiKey) return;

  try {
    const response = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken })
    });
    const data = await response.json();
    if (!response.ok) return firebaseAuthError(res, data, 'Unable to refresh the token. Please log in again.');

    return res.status(200).json({
      success: true,
      message: 'ID token refreshed successfully.',
      uid: data.user_id,
      token: data.id_token,
      idToken: data.id_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in
    });
  } catch (error) {
    console.error('Firebase token refresh error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to refresh the token.' });
  }
};

module.exports = { registerUser, loginUser, refreshIdToken };
