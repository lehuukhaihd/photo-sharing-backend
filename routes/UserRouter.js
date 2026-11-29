const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

router.get("/list", async (req, res) => {
	try {
		const [users, photoCounts, commentCounts] = await Promise.all([
			User.find({}, { _id: 1, first_name: 1, last_name: 1 }).lean(),
			Photo.aggregate([
				{ $group: { _id: "$user_id", count: { $sum: 1 } } },
			]),
			Photo.aggregate([
				{ $unwind: "$comments" },
				{ $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
			]),
		]);

		const photoCountByUser = new Map(
			photoCounts.map((entry) => [entry._id.toString(), entry.count]),
		);
		const commentCountByUser = new Map(
			commentCounts.map((entry) => [entry._id.toString(), entry.count]),
		);

		res.json(
			users.map((user) => ({
				...user,
				photo_count: photoCountByUser.get(user._id.toString()) || 0,
				comment_count: commentCountByUser.get(user._id.toString()) || 0,
			})),
		);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.get("/:id", async (req, res) => {
	const { id } = req.params;
	try {
		const user = await User.findById(
			id,
			"_id first_name last_name location description occupation",
		).lean();

		if (!user) {
			return res.status(400).json({ error: "User not found" });
		}

		res.json(user);
	} catch (err) {
		res.status(400).json({ error: "Invalid user id" });
	}
});

module.exports = router;
