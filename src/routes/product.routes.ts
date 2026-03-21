import { Router , RequestHandler} from "express";
import * as productController from "../controllers/product.controller";
import { isAuthenticated } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/authorizeRoles.middleware";
import { UserRole } from "../models/user.model";
import { uploadImages } from "../middleware/multer.middleware";

const router = Router();

// Public


router.get("/",productController.getAllProducts);
router.get("/:id",productController.getProduct);

//Farmer only

const farmerMiddleware = [isAuthenticated, authorizeRoles(UserRole.FARMER)] as RequestHandler[];;

router.post("/create", farmerMiddleware, uploadImages, productController.createProductController);
router.post(
  '/generate-description',
  farmerMiddleware,  // ✅ Sirf logged-in user kar sake
  productController.generateDescription
);
router.get("/my/listings", farmerMiddleware,productController.getMyProducts);
router.patch("/:id", farmerMiddleware, productController.updateProductController);
router.delete("/:id", farmerMiddleware, productController.deleteProductController);
router.patch("/:id/status", isAuthenticated, productController.updateProductStatus)


// POST /api/products/generate-description

export default router;