import type { RequestHandler } from 'express';
import { authService } from '../services/auth.service';
import configuredPassport from '../config/passport';
import type { RegisterUserInput } from '../schemas/auth.schema';

export const registerUser: RequestHandler = async (req, res) => {
  const { username, password } = req.body as RegisterUserInput;

  const user = await authService.createUser(username, password);

  return res.status(201).json({
    success: true,
    message: 'Registration complete.',
    data: {
      user,
    },
  });
};

export const loginUser: RequestHandler = (req, res, next) => {
  configuredPassport.authenticate(
    'local',
    (
      err: Error | null,
      user: Express.User | false,
      info?: { message?: string },
    ) => {
      // Handle unexpected system/database errors
      if (err) {
        return next(err);
      }
      // Credentials failed! (Triggered by done(null, false, { message }) in LocalStrategy)
      if (!user) {
        return res.status(401).json({
          success: false,
          message: info?.message || 'Invalid username or password.',
        });
      }

      req.login(user, (err) => {
        if (err) {
          return next(err);
        }

        return res.json({
          success: true,
          message: 'Login successful.',
          data: {
            user: {
              id: user.id,
              username: user.username,
              createdAt: user.createdAt,
              updatedAt: user.updatedAt,
              profile: user.profile,
            },
          },
        });
      });
    },
  )(req, res, next);
};

export const logoutUser: RequestHandler = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.session.destroy((destroyErr) => {
      if (destroyErr) {
        return next(destroyErr);
      }

      res.clearCookie('sid');

      return res.json({
        success: true,
        message: 'Successfully logged out.',
      });
    });
  });
};

export const getMe: RequestHandler = (req, res) => {
  // Return the user already deserialized by Passport
  return res.json({
    success: true,
    message: 'Current user found.',
    data: {
      user: req.user || null,
    },
  });
};
