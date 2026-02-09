import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Form } from "../entities/Form";
import { FormVersion } from "../entities/FormVersion";
import type { FormField } from "../types/FormField";

const formRepo = () => AppDataSource.getRepository(Form);
const versionRepo = () => AppDataSource.getRepository(FormVersion);

export async function createVersion(req: Request, res: Response, next: NextFunction) {
  try {
    const formId = req.params.id as string;
    const form = await formRepo().findOne({ where: { id: formId } });
    if (!form) {
      res.status(404).json({ error: "Form not found" });
      return;
    }
    const { fields } = req.body as { fields?: FormField[] };
    if (!Array.isArray(fields)) {
      res.status(400).json({ error: "fields must be an array of form field definitions" });
      return;
    }
    const latest = await versionRepo()
      .createQueryBuilder("v")
      .where("v.formId = :formId", { formId })
      .orderBy("v.version", "DESC")
      .take(1)
      .getOne();
    const nextVersion = latest ? latest.version + 1 : 1;
    const version = versionRepo().create({
      formId,
      version: nextVersion,
      fields,
    });
    const saved = await versionRepo().save(version);
    res.status(201).json(saved);
  } catch (e) {
    next(e);
  }
}

export async function getVersions(req: Request, res: Response, next: NextFunction) {
  try {
    const formId = req.params.id as string;
    const form = await formRepo().findOne({ where: { id: formId } });
    if (!form) {
      res.status(404).json({ error: "Form not found" });
      return;
    }
    const versions = await versionRepo().find({
      where: { formId },
      order: { version: "DESC" },
    });
    res.json(versions);
  } catch (e) {
    next(e);
  }
}

export async function getVersionById(req: Request, res: Response, next: NextFunction) {
  try {
    const formId = req.params.id as string;
    const versionId = req.params.versionId as string;
    const version = await versionRepo().findOne({
      where: { id: versionId, formId },
    });
    if (!version) {
      res.status(404).json({ error: "Form version not found" });
      return;
    }
    res.json(version);
  } catch (e) {
    next(e);
  }
}
