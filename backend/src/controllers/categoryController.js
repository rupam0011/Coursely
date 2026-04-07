const Category = require("../models/Category");
const { uploadOnCloudinary } = require("../utils/cloudinary");

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public (Teachers use this to populate their dropdown, Landing page uses it for display)
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const createCategory = async (req, res) => {
  try {
    const { name, specializations, imageUrl } = req.body; // Add imageUrl here

    if (!name) return res.status(400).json({ message: "Category name is required" });
    
    // Ensure either a file OR an imageUrl is provided
    if (!req.file && !imageUrl) {
      return res.status(400).json({ message: "Category image (file or link) is required" });
    }

    let parsedSpecializations = [];
    if (specializations) {
      parsedSpecializations = specializations.split(",").map((s) => s.trim()).filter((s) => s !== "");
    }

    // Determine the final image string to save
    let finalImageUrl = imageUrl; // Default to the provided link
    
    // If a file was uploaded, process it through Cloudinary
    if (req.file) {
      const cloudinaryResponse = await uploadOnCloudinary(req.file.path);
      if (!cloudinaryResponse) return res.status(500).json({ message: "Error uploading image" });
      finalImageUrl = cloudinaryResponse.secure_url;
    }

    const category = await Category.create({
      name,
      image: finalImageUrl,
      specializations: parsedSpecializations,
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "Category already exists" });
    res.status(500).json({ message: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name, specializations } = req.body;
    let category = await Category.findById(req.params.id);

    if (!category) return res.status(404).json({ message: "Category not found" });

    const updateData = {};
    if (name) updateData.name = name;

    // Parse updating specializations
    if (specializations) {
      updateData.specializations = specializations
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== "");
    }

    if (req.file) {
      const cloudinaryResponse = await uploadOnCloudinary(req.file.path);
      if (cloudinaryResponse) updateData.image = cloudinaryResponse.secure_url;
    }

    category = await Category.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private (Admin Only)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    await category.deleteOne();

    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};