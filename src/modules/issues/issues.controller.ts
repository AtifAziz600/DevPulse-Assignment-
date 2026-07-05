import { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { AuthRequest } from '../../types';
import {
  createIssue,
  getAllIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
} from './issues.service';

export const create = asyncHandler(async (req: AuthRequest, res: Response) => {
  const issue = await createIssue(req.user!.id, req.body);
  res.status(201).json(success(issue, 'Issue created successfully'));
});

export const getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  const issues = await getAllIssues({
    sort: req.query.sort as 'newest' | 'oldest' | undefined,
    type: req.query.type as 'bug' | 'feature_request' | undefined,
    status: req.query.status as 'open' | 'in_progress' | 'resolved' | undefined,
  });
  res.status(200).json(success(issues, 'Issues retrieved successfully'));
});

export const getOne = asyncHandler(async (req: AuthRequest, res: Response) => {
  const issue = await getIssueById(req.params.id as string);
  res.status(200).json(success(issue, 'Issue retrieved successfully'));
});

export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
  const issue = await updateIssue(req.params.id as string, req.body, req.user!.id, req.user!.role);
  res.status(200).json(success(issue, 'Issue updated successfully'));
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  await deleteIssue(req.params.id as string);
  res.status(200).json(success(null, 'Issue deleted successfully'));
});