import type { RequestHandler } from 'express';
import { authService } from '../services/auth.service';
import configuredPassport from '../config/passport';
import type { RegisterUserInput } from '../schemas/auth.schema';
import { UnauthenticatedError } from '../errors/app.error';

export const registerUser: RequestHandler = async (req, res) => {
  const { username, password } = req.body as RegisterUserInput;

  const { data } = await authService.createUser(username, password);

  return res.status(201).json({
    success: true,
    message: 'Registration complete.',
    data,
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
        throw new UnauthenticatedError(
          info?.message || 'Invalid username or password',
        );
      }

      req.login(user, (err) => {
        if (err) {
          return next(err);
        }

        return res.json({
          success: true,
          message: 'Login successful.',
          data: {
            id: user.id,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            profile: user.profile,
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
    data: req.user || null,
  });
};

export const createGuestLogin: RequestHandler = async (req, res, next) => {
  const result = await authService.createGuest();
  const guestUser = result.data;

  req.login(guestUser, (err) => {
    if (err) {
      return next(err);
    }

    return res.status(201).json({
      success: true,
      message: 'Guest login successful.',
      data: guestUser,
    });
  });
};
