import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Form } from "../entities/Form";
import { FormSubmission } from "../entities/FormSubmission";
import { FormVersion } from "../entities/FormVersion";
import { validateSubmission } from "../utils/validateSubmission";

const formRepo = () => AppDataSource.getRepository(Form);
const versionRepo = () => AppDataSource.getRepository(FormVersion);
const submissionRepo = () => AppDataSource.getRepository(FormSubmission);

export async function submit(req: Request, res: Response, next: NextFunction) {
  try {
    const formId = req.params.formId as string;
    const versionId = req.params.versionId as string;
    const version = await versionRepo().findOne({
      where: { id: versionId, formId },
    });
    if (!version) {
      res.status(404).json({ error: "Form version not found" });
      return;
    }
    const { responses = {} } = req.body as {
      responses?: Record<string, string | number | boolean>;
    };
    if (typeof responses !== "object" || responses === null) {
      res.status(400).json({ error: "responses must be an object" });
      return;
    }
    const { valid, errors } = validateSubmission(version.fields, responses as Record<string, unknown>);
    if (!valid) {
      res.status(400).json({ error: "Validation failed", errors });
      return;
    }
    const submission = submissionRepo().create({
      formVersionId: version.id,
      responses: responses as Record<string, string | number | boolean>,
    });
    const saved = await submissionRepo().save(submission);
    res.status(201).json(saved);
  } catch (e) {
    next(e);
  }
}

export async function getSubmissions(req: Request, res: Response, next: NextFunction) {
  try {
    const formId = req.params.id as string;
    const versionId = req.query.versionId as string | undefined;
    const form = await formRepo().findOne({ where: { id: formId } });
    if (!form) {
      res.status(404).json({ error: "Form not found" });
      return;
    }
    const qb = submissionRepo()
      .createQueryBuilder("s")
      .innerJoin("s.formVersion", "v")
      .where("v.formId = :formId", { formId })
      .orderBy("s.submittedAt", "DESC");
    if (versionId) qb.andWhere("s.formVersionId = :versionId", { versionId });
    const submissions = await qb.getMany();
    res.json(submissions);
  } catch (e) {
    next(e);
  }
}

export async function getSubmissionById(req: Request, res: Response, next: NextFunction) {
  try {
    const formId = req.params.id as string;
    const submissionId = req.params.submissionId as string;
    const submission = await submissionRepo().findOne({
      where: { id: submissionId },
      relations: ["formVersion"],
    });
    if (!submission || submission.formVersion.formId !== formId) {
      res.status(404).json({ error: "Submission not found" });
      return;
    }
    res.json(submission);
  } catch (e) {
    next(e);
  }
}
