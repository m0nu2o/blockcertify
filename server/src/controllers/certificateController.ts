
import { Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import Certificate from '../models/Certificate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { createAuditLog } from '../services/auditService.js';
import { bulkIssueCertificates, CertificateUpdateInput, issueCertificate, revokeCertificate, updateCertificate, approveCertificate, revokeBulk, createCertificatePdfBuffer } from '../services/certificateService.js';
import { exportCertificatesCsv, exportCertificatesExcel, exportCertificatesPdf, exportAuditLogsCsv, exportAuditLogsPdf } from '../services/exportService.js';
import { buildCertificateAccessQuery, assertCertificateAccess, resolveAuthorizedInstitutionId } from '../utils/authorization.js';
import { ApiError } from '../utils/ApiError.js';
import { issueSchema, listQuerySchema, updateCertificateSchema } from '../validators/certificateValidator.js';

const assertNoForbiddenKeys = (value: unknown, path = 'body') => {
  if (value === null || typeof value !== 'object') {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoForbiddenKeys(item, `${path}[${index}]`));
    return;
  }

  const record = value as Record<string, unknown>;
  const forbidden = ['status', 'blockchainStatus', 'fileHash', 'metadataHash', 'transactionHash', 'history', 'version'];
  forbidden.forEach((key) => {
    if (key in record) {
      throw new ApiError(400, `Direct modification of ${key} is forbidden`);
    }
  });

  Object.entries(record).forEach(([key, val]) => {
    assertNoForbiddenKeys(val, `${path}.${key}`);
  });
};

export const createCertificate = asyncHandler(async (req: Request, res: Response) => {
  const body = issueSchema.parse(req.body);
  const requestedInstId = body.institutionId?.trim() || undefined;
  const authorizedInstitutionId = await resolveAuthorizedInstitutionId(req.user, requestedInstId);
  body.institutionId = authorizedInstitutionId;

  let pdfBuffer = req.file?.buffer;
  let pdfFileName = req.file?.originalname || `${body.studentId || 'certificate'}.pdf`;

  // Verify actual PDF magic bytes instead of trusting client-supplied MIME header
  if (pdfBuffer && pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    throw new ApiError(400, 'Uploaded file is not a valid PDF document');
  }

  if (!pdfBuffer) {
    const certificateId = (body as any).certificateId || `BC-${uuidv4().slice(0, 8).toUpperCase()}`;
    const clientBase = (process.env.PUBLIC_VERIFY_URL || (process.env.CLIENT_URL && !process.env.CLIENT_URL.includes('localhost') ? process.env.CLIENT_URL : '') || 'https://blockcertify.pages.dev').replace(/\/$/, '');
    const verificationUrl = `${clientBase}/certificate/${certificateId}`;
    pdfBuffer = await createCertificatePdfBuffer({
      certificateId,
      studentName: body.studentName,
      studentId: body.studentId,
      degree: body.degree,
      course: body.course,
      department: body.department,
      institutionName: body.institutionName || 'Issuing Institution',
      issueDate: body.issueDate,
      expiryDate: body.expiryDate || undefined,
      verificationUrl,
    });
    pdfFileName = `${certificateId}.pdf`;
    (body as any).certificateId = certificateId;
  }

  const draft = req.body.draft === 'true';
  const certificate = await issueCertificate({
    payload: body,
    pdfBuffer: pdfBuffer!,
    pdfFileName,
    actorId: req.user!._id,
    draft,
  });

  await createAuditLog({
    req,
    actor: req.user!._id,
    actorEmail: req.user!.email,
    action: draft ? 'certificate.draft_created' : 'certificate.issued',
    entity: 'Certificate',
    entityId: certificate.id,
    metadata: { certificateId: certificate.certificateId },
  });

  return sendSuccess(res, certificate, draft ? 'Certificate draft created' : 'Certificate issued successfully', 201);
});

export const createBulkCertificates = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new Error('CSV file is required');
  const institutionId = await resolveAuthorizedInstitutionId(req.user, req.body.institutionId);
  const records = await bulkIssueCertificates({ csvBuffer: req.file.buffer, institutionId, actorId: req.user!._id });

  await createAuditLog({
    req,
    actor: req.user!._id,
    actorEmail: req.user!.email,
    action: 'certificate.bulk_issued',
    entity: 'Certificate',
    metadata: { institutionId, succeededCount: records.succeeded.length, failedCount: records.failed.length },
  });

  return sendSuccess(res, records, 'Bulk certificates processed', 201);
});

export const listCertificates = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, search, status } = listQuerySchema.parse(req.query);
  const accessQuery = await buildCertificateAccessQuery(req.user);
  const query: Record<string, unknown> = { ...accessQuery };

  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [{ studentName: { $regex: escapedSearch, $options: 'i' } }, { certificateId: { $regex: escapedSearch, $options: 'i' } }];
  }

  if (status.trim()) query.status = status.trim();

  const [items, total] = await Promise.all([
    Certificate.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Certificate.countDocuments(query),
  ]);

  return sendSuccess(res, { items, total, page, limit }, 'Certificates fetched');
});

export const getCertificate = asyncHandler(async (req: Request, res: Response) => {
  const certificate = await Certificate.findOne({ certificateId: req.params.id }).populate('student institution');
  if (!certificate) throw new ApiError(404, 'Certificate not found');

  await assertCertificateAccess(req.user, certificate);

  return sendSuccess(res, certificate, 'Certificate fetched');
});

export const revokeCertificateController = asyncHandler(async (req: Request, res: Response) => {
  const body = z.object({ reason: z.string().min(5) }).parse(req.body);
  const certificate = await revokeCertificate({ certificateId: String(req.params.id), reason: body.reason, actor: req.user });

  await createAuditLog({
    req,
    actor: req.user!._id,
    actorEmail: req.user!.email,
    action: 'certificate.revoked',
    entity: 'Certificate',
    entityId: certificate.id,
    metadata: { certificateId: certificate.certificateId, reason: body.reason },
    severity: 'warning',
  });

  return sendSuccess(res, certificate, 'Certificate revoked');
});

export const updateCertificateController = asyncHandler(async (req: Request, res: Response) => {
  assertNoForbiddenKeys(req.body);
  const updates = updateCertificateSchema.parse(req.body) as CertificateUpdateInput;
  const certificate = await updateCertificate({ certificateId: String(req.params.id), updates, actor: req.user });

  await createAuditLog({
    req,
    actor: req.user!._id,
    actorEmail: req.user!.email,
    action: 'certificate.updated',
    entity: 'Certificate',
    entityId: certificate.id,
    metadata: { certificateId: certificate.certificateId, updates },
  });

  return sendSuccess(res, certificate, 'Certificate updated');
});

export const exportCertificatesController = asyncHandler(async (req: Request, res: Response) => {
  const type = String(req.params.type);
  if (type !== 'csv' && type !== 'xlsx' && type !== 'pdf') {
    throw new ApiError(400, 'Unsupported export format. Use csv, xlsx, or pdf.');
  }
  const accessQuery = await buildCertificateAccessQuery(req.user);
  if (type === 'csv') {
    const csv = await exportCertificatesCsv(accessQuery);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="certificates.csv"');
    return res.send(csv);
  }
  if (type === 'xlsx') {
    const xlsx = await exportCertificatesExcel(accessQuery);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="certificates.xlsx"');
    return res.send(xlsx);
  }
  const pdf = await exportCertificatesPdf(accessQuery);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="certificates.pdf"');
  return res.send(pdf);
});

export const approveCertificateController = asyncHandler(async (req: Request, res: Response) => {
  const certificate = await approveCertificate({
    id: String(req.params.id),
    actorId: req.user!._id,
    actor: req.user,
  });

  await createAuditLog({
    req,
    actor: req.user!._id,
    actorEmail: req.user!.email,
    action: 'certificate.approved',
    entity: 'Certificate',
    entityId: certificate.id,
    metadata: { certificateId: certificate.certificateId },
  });

  return sendSuccess(res, certificate, 'Certificate approved and issued successfully');
});

export const exportAuditLogsController = asyncHandler(async (req: Request, res: Response) => {
  if (req.user?.role !== 'admin') {
    throw new ApiError(403, 'Audit log export is restricted to administrators');
  }
  const type = String(req.params.type);
  if (type !== 'csv' && type !== 'pdf') {
    throw new ApiError(400, 'Unsupported export format. Use csv or pdf.');
  }
  if (type === 'csv') {
    const csv = await exportAuditLogsCsv({});
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="audit-logs.csv"');
    return res.send(csv);
  }
  const pdf = await exportAuditLogsPdf({});
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="audit-logs.pdf"');
  return res.send(pdf);
});

const revokeBulkSchema = z.object({
  certificateIds: z.array(z.string().trim().min(4)).min(1, 'certificateIds array is required').max(50),
  reason: z.string().trim().min(5, 'Reason must be at least 5 characters').max(500),
});

export const revokeBulkController = asyncHandler(async (req: Request, res: Response) => {
  const { certificateIds, reason } = revokeBulkSchema.parse(req.body);

  const results = await revokeBulk({ certificateIds, reason, actor: req.user });

  await createAuditLog({
    req,
    actor: req.user!._id,
    actorEmail: req.user!.email,
    action: 'certificate.revoked.bulk',
    entity: 'Certificate',
    entityId: 'bulk',
    metadata: { count: certificateIds.length, reason },
  });

  return sendSuccess(res, results, 'Bulk revocation processed');
});
