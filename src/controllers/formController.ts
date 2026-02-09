import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Form } from "../entities/Form";

const formRepo = () => AppDataSource.getRepository(Form);

export async function createForm(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description } = req.body as { name?: string; description?: string };
    if (!name || typeof name !== "string" || name.trim() === "") {
      res.status(400).json({ error: "name is required and must be a non-empty string" });
      return;
    }
    const form = formRepo().create({
      name: name.trim(),
      description: description != null ? String(description).trim() || null : null,
    });
    const saved = await formRepo().save(form);
    res.status(201).json(saved);
  } catch (e) {
    next(e);
  }
}

export async function getForms(req: Request, res: Response, next: NextFunction) {
  try {
    const active = req.query.active;
    const qb = formRepo().createQueryBuilder("f").orderBy("f.createdAt", "DESC");
    if (active === "true") qb.andWhere("f.isActive = :active", { active: true });
    if (active === "false") qb.andWhere("f.isActive = :active", { active: false });
    const forms = await qb.getMany();
    res.json(forms);
  } catch (e) {
    next(e);
  }
}

export async function getFormById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const form = await formRepo().findOne({ where: { id } });
    if (!form) {
      res.status(404).json({ error: "Form not found" });
      return;
    }
    res.json(form);
  } catch (e) {
    next(e);
  }
}
