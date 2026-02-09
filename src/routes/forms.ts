import { Router } from "express";
import * as formController from "../controllers/formController";
import * as formVersionController from "../controllers/formVersionController";
import * as submissionController from "../controllers/submissionController";

const router = Router();

router.post("/", formController.createForm);
router.get("/", formController.getForms);
router.get("/:id", formController.getFormById);

router.post("/:id/versions", formVersionController.createVersion);
router.get("/:id/versions", formVersionController.getVersions);
router.get("/:id/versions/:versionId", formVersionController.getVersionById);

router.post("/:formId/versions/:versionId/submit", submissionController.submit);

router.get("/:id/submissions", submissionController.getSubmissions);
router.get("/:id/submissions/:submissionId", submissionController.getSubmissionById);

export default router;
