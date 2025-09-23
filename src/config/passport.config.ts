import passport from 'passport';
import type { Request } from 'express';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import type { StrategyOptions } from 'passport-jwt';
import { User } from '@src/models/user.model.ts';
import { getJwtSecret } from './env.config.ts';

// Custom cookie extractor function
function cookieExtractor(req: Request) {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies['authToken'];
  }
  return token;
}

// Combined extractor: try cookie first, then Authorization header
function combinedExtractor(req: Request) {
  // First try to extract from cookie
  let token = cookieExtractor(req);

  // If no cookie token, try Authorization header
  if (!token) {
    token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
  }

  return token;
}

export function configurePassport() {
  const opts: StrategyOptions = {
    jwtFromRequest: combinedExtractor,
    secretOrKey: getJwtSecret(),
  };

  passport.use(
    'jwt',
    new JwtStrategy(opts, async (payload, done) => {
      try {
        const user = await User.findById(payload.userId).select('-password');

        if (!user) {
          return done(null, false);
        }

        if (!user.isVerified) {
          return done(null, false);
        }

        return done(null, user);
      } catch (error) {
        return done(error, false);
      }
    })
  );
}
