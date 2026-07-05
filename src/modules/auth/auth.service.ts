import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/bd';
import { AppError } from '../../utils/AppError';
import { RegisterBody, LoginBody } from '../../types';

const generateToken = (id: string, name: string, role: string): string => {
  return jwt.sign({ id, name, role }, process.env.JWT_SECRET as string, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  } as jwt.SignOptions);
};

export const registerUser = async (body: RegisterBody) => {
  const { name, email, password, role = 'contributor' } = body;

  const validRoles = ['contributor', 'maintainer'];
  if (!validRoles.includes(role)) {
    throw new AppError(400, 'Invalid role');
  }

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw new AppError(409, 'Email already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );

  return result.rows[0];
};

export const loginUser = async (body: LoginBody) => {
  const { email, password } = body;

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = generateToken(user.id, user.name, user.role);
  const { password: _, ...userData } = user;

  return { user: userData, token };
};