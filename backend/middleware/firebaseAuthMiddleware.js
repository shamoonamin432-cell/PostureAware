const admin = require('../config/firebaseAdmin');

const protectFirebase = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      console.log('🔹 [Auth Middleware] Token received:', token.substring(0, 10) + '...');

      // Verify the ID token using Firebase Admin
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      console.log('✅ [Auth Middleware] Token verified for UID:', decodedToken.uid);
      console.log('📧 [Auth Middleware] Token email:', decodedToken.email);

      // Attach the decoded user to the request object
      req.firebaseUser = decodedToken;
      
      next();
    } catch (error) {
      console.error('❌ [Auth Middleware] Verification Error:', error.message);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    console.warn('⚠️ [Auth Middleware] No token provided');
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protectFirebase };
