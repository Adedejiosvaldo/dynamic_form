import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import type { FormField } from "../types/FormField";
import { Form } from "./Form";
import { FormSubmission } from "./FormSubmission";

@Entity("form_versions")
@Unique("UQ_form_version", ["formId", "version"])
export class FormVersion {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "form_id", type: "uuid" })
  formId!: string;

  @ManyToOne(() => Form, (form) => form.versions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "form_id" })
  form!: Form;

  @Column({ type: "int" })
  version!: number;

  @Column({ type: "jsonb" })
  fields!: FormField[];

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @OneToMany(() => FormSubmission, (s: FormSubmission) => s.formVersion)
  submissions!: FormSubmission[];
}
