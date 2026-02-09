import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { FormVersion } from "./FormVersion";

@Entity("form_submissions")
export class FormSubmission {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "form_version_id", type: "uuid" })
  formVersionId!: string;

  @ManyToOne(() => FormVersion, (v) => v.submissions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "form_version_id" })
  formVersion!: FormVersion;

  @Column({ type: "jsonb" })
  responses!: Record<string, string | number | boolean>;

  @CreateDateColumn({ name: "submitted_at" })
  submittedAt!: Date;
}
