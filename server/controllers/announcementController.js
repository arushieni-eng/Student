import Announcement from "../models/announcement.js";

export const getAnnouncements = async (req, res) => {
  try {
    const { role } = req.user;
    const { className } = req.query;
    const now = new Date();

    let filter = {
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }]
    };

    if (role !== "admin") {
      const targets = [{ targetType: "all" }];
      if (role === "teacher") targets.push({ targetType: "teachers" });
      if (role === "student") targets.push({ targetType: "students" });
      if (className) targets.push({ targetType: "class", targetClass: className });
      filter.$and = [{ $or: targets }];
    }

    const announcements = await Announcement.find(filter)
      .sort({ pinned: -1, createdAt: -1 })
      .limit(100);

    res.json({ success: true, data: announcements });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, type, targetType, targetClass, expiresAt, pinned } = req.body;
    if (!title || !message) return res.status(400).json({ message: "title and message are required" });

    const ann = await Announcement.create({
      title, message,
      type:        type       || "info",
      targetType:  targetType || "all",
      targetClass: targetClass || "",
      createdBy:   req.user._id,
      creatorName: req.user.name || "",
      expiresAt:   expiresAt ? new Date(expiresAt) : null,
      pinned:      pinned || false,
    });

    res.status(201).json({ success: true, data: ann });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const ann = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ann) return res.status(404).json({ message: "Not found" });
    res.json({ success: true, data: ann });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};