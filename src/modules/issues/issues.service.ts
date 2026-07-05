import { pool } from '../../config/bd';
import { AppError } from '../../utils/AppError';
import { CreateIssueBody, UpdateIssueBody } from '../../types';

export const createIssue = async (userId: string, body: CreateIssueBody) => {
  const { title, description, type } = body;

  const result = await pool.query(
    `INSERT INTO issues (title, description, type, status, reporter_id)
     VALUES ($1, $2, $3, 'open', $4)
     RETURNING id, title, description, type, status, reporter_id, created_at, updated_at`,
    [title, description, type, userId]
  );

  return result.rows[0];
};

export const getAllIssues = async (params?: {
  sort?: 'newest' | 'oldest';
  type?: 'bug' | 'feature_request';
  status?: 'open' | 'in_progress' | 'resolved';
}) => {
  let query = 'SELECT * FROM issues';
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params?.type) {
    conditions.push(`type = $${conditions.length + 1}`);
    values.push(params.type);
  }

  if (params?.status) {
    conditions.push(`status = $${conditions.length + 1}`);
    values.push(params.status);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  const sortOrder = params?.sort === 'oldest' ? 'ASC' : 'DESC';
  query += ` ORDER BY created_at ${sortOrder}`;

  const issuesResult = await pool.query(query, values);
  const issues = issuesResult.rows;

  if (issues.length === 0) {
    return [];
  }

  const reporterIds = [...new Set(issues.map((i: { reporter_id: number }) => i.reporter_id))];
  const reportersResult = await pool.query(
    `SELECT id, name, role FROM users WHERE id IN (${reporterIds.map((_, idx) => `$${idx + 1}`).join(', ')})`,
    reporterIds
  );

  const reportersMap = new Map(
    reportersResult.rows.map((r: { id: number; name: string; role: string }) => [String(r.id), r])
  );

  return issues.map((issue: { reporter_id: number; [key: string]: unknown }) => ({
    ...issue,
    reporter: reportersMap.get(String(issue.reporter_id)) || null,
  }));
};

export const getIssueById = async (id: string) => {
  const result = await pool.query('SELECT * FROM issues WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new AppError(404, 'Issue not found');
  }

  const issue = result.rows[0];

  const reporterResult = await pool.query(
    'SELECT id, name, role FROM users WHERE id = $1',
    [issue.reporter_id]
  );

  return {
    ...issue,
    reporter: reporterResult.rows[0] || null,
  };
};

export const updateIssue = async (id: string, body: UpdateIssueBody, userId?: string, userRole?: string) => {
  const result = await pool.query('SELECT * FROM issues WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new AppError(404, 'Issue not found');
  }

  const existing = result.rows[0];

  if (existing.status === 'resolved') {
    throw new AppError(409, 'Cannot edit a resolved issue');
  }

  if (userRole === 'maintainer') {
    // Maintainer can update any issue
  } else if (String(existing.reporter_id) === String(userId) && existing.status === 'open') {
    // Contributor can update own issue only if open
    // Contributors cannot change status
    if (body.status && body.status !== existing.status) {
      throw new AppError(403, 'Contributors cannot change issue status');
    }
  } else {
    throw new AppError(403, 'Not authorized to update this issue');
  }

  const fields = Object.keys(body);
  if (fields.length === 0) {
    throw new AppError(400, 'No fields provided to update');
  }

  const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const values = Object.values(body);

  const updateResult = await pool.query(
    `UPDATE issues SET ${setClause}, updated_at = NOW() WHERE id = $${fields.length + 1} RETURNING *`,
    [...values, id]
  );

  return updateResult.rows[0];
};

export const deleteIssue = async (id: string) => {
  await getIssueById(id);
  await pool.query('DELETE FROM issues WHERE id = $1', [id]);
};