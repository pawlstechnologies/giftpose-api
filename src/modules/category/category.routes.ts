import { Router } from 'express';
import {
    createCategory,
    listCategories,
    listSubCategories,
    createSubCategory,
    createContent,
    listContents,
    listCategoriesTree,
    searchCategories,
    updateCategory,
    deleteCategory,
    updateSubCategory,
    deleteSubCategory,
    updateContent,
    deleteContent,
} from './category.controller';

import { upload } from '../../middleware/upload.middleware';
import { bulkUploadCSVController } from './bulkUpload.controller';

const router = Router();

router.post("/", createCategory);
router.get("/", listCategories);

router.post("/subcategories", createSubCategory);
router.get("/subcategories", listSubCategories);

router.post("/contents", createContent);
router.get("/contents", listContents);

router.get("/tree", listCategoriesTree);
router.post("/search", searchCategories);

router.post(
  "/bulk-upload",
  upload.single("file"),
  bulkUploadCSVController
);

// Category update & delete
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

// Subcategory update & delete
router.put("/subcategories/:id", updateSubCategory);
router.put("/subcategory/:id", updateSubCategory);
router.delete("/subcategories/:id", deleteSubCategory);
router.delete("/subcategory/:id", deleteSubCategory);

// Content update & delete
router.put("/contents/:id", updateContent);
router.put("/content/:id", updateContent);
router.delete("/contents/:id", deleteContent);
router.delete("/content/:id", deleteContent);

export default router;


