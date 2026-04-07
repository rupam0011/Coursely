const express = require("express");
const router = express.Router();
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

// Import your existing middlewares (adjust paths if necessary)
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/multer"); // Assuming you have multer set up for file parsing

// PUBLIC ROUTE: Anyone (Teachers, Students, Guests) can view categories
router.get("/", getCategories);

// ADMIN ONLY ROUTES: Creating, Updating, and Deleting
router.post(
  "/",
  protect,
  authorize("admin"), // STOPS TEACHERS HERE
  upload.single("image"),
  createCategory
);

router.put(
  "/:id",
  protect,
  authorize("admin"), // STOPS TEACHERS HERE
  upload.single("image"),
  updateCategory
);

router.delete(
  "/:id",
  protect,
  authorize("admin"), // STOPS TEACHERS HERE
  deleteCategory
);

module.exports = router;