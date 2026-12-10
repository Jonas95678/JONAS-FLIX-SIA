// Importing firebaseConfig initializes the Firebase Admin default app once.
require('../configuration/firebaseConfig');
const { getAuth } = require('firebase-admin/auth');

const verifyFirebaseToken = async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Bearer token is required for this request.'
    });
  }

  try {
    const decodedToken = await getAuth().verifyIdToken(match[1]);
    req.user = decodedToken;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired Firebase ID token.'
    });
  }
};

module.exports = verifyFirebaseToken;
