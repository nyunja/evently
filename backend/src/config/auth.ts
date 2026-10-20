import dotenv from 'dotenv';

dotenv.config();

const MIN_SECRET_LENGTH = 32;

const requireSecret = (name: string): string => {
  const value = process.env[name];
  if (!value || value.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `${name} must be set to a value of at least ${MIN_SECRET_LENGTH} characters. ` +
        'Refusing to start with an insecure or missing JWT secret.'
    );
  }
  return value;
};

export const JWT_ACCESS_SECRET = requireSecret('JWT_ACCESS_SECRET');
export const JWT_REFRESH_SECRET = requireSecret('JWT_REFRESH_SECRET');

if (JWT_ACCESS_SECRET === JWT_REFRESH_SECRET) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different values.');
}
