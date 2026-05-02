const express = require("express");
const router = express.Router();
const Story = require("../models/Story");

// ✅ Route check
router.get("/check", (req, res) => {
  res.json({ status: "ok", message: "Stories route is active" });
});

// ✅ Get all stories
router.get("/all-stories", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category;
    const featured = req.query.featured;
    const isPublic = req.query.isPublic ?? "true";

    const skip = (page - 1) * limit;
    const query = {
      isPublic: isPublic === "false" ? false : true,
    };

    if (category && category !== "all") query.category = category;
    if (featured === "true") query.isFeatured = true;
    if (featured === "false") query.isFeatured = false;

    const stories = await Story.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Story.countDocuments(query);

    res.json({
      stories,
      hasMore: skip + stories.length < total,
    });
  } catch (error) {
    console.error("Error fetching stories:", error);
    res.status(500).json({ error: "Failed to fetch stories" });
  }
});

// ✅ Admin stories
router.get("/admin-stories", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const stories = await Story.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Story.countDocuments();

    res.json({
      stories,
      hasMore: skip + stories.length < total,
    });
  } catch (error) {
    console.error("Error fetching admin stories:", error);
    res.status(500).json({ error: "Failed to fetch admin stories" });
  }
});

// ✅ Create story
router.post("/all-stories", async (req, res) => {
  try {
    const {
      content,
      category,
      isPublic = true,
      isFeatured = false,
      media,
    } = req.body;

    if (!content || !category) {
      return res
        .status(400)
        .json({ error: "Content and category are required" });
    }

    const newStory = new Story({
      content,
      category,
      isPublic,
      isFeatured,
      media,
    });

    const savedStory = await newStory.save();
    res.status(201).json(savedStory);
  } catch (error) {
    console.error("Error creating story:", error);
    res.status(500).json({ error: "Failed to create story" });
  }
});

// ✅ Update story
// ✅ Update story safely
router.put("/story/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Only include defined fields (avoid overwriting with undefined)
    const updateData = {};
    ["content", "category", "isPublic", "isFeatured", "media"].forEach(
      (key) => {
        if (req.body[key] !== undefined) updateData[key] = req.body[key];
      }
    );

    const updatedStory = await Story.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedStory) {
      return res.status(404).json({ error: "Story not found" });
    }

    res.status(200).json(updatedStory);
  } catch (error) {
    console.error("Error updating story:", error);
    res
      .status(500)
      .json({ error: "Failed to update story", details: error.message });
  }
});

// ✅ Delete story
router.delete("/story/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Story.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: "Story not found" });
    }

    res.status(200).json({ message: "Story deleted successfully" });
  } catch (error) {
    console.error("Error deleting story:", error);
    res.status(500).json({ error: "Failed to delete story" });
  }
});

// ✅ Get a single story by ID
router.get("/story/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const story = await Story.findById(id);

    if (!story) {
      return res.status(404).json({ error: "Story not found" });
    }

    res.json(story);
  } catch (error) {
    console.error("Error fetching story:", error);
    res.status(500).json({ error: "Failed to fetch story" });
  }
});
 
module.exports = router;
