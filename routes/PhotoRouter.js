const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

router.get("/commentsByUser/:id", async (request, response) => {
	try {
		const { id } = request.params;
		const userExists = await User.exists({ _id: id });
		if (!userExists) {
			return response.status(400).json({ error: "User not found" });
		}

		const photos = await Photo.find(
			{ "comments.user_id": id },
			"_id user_id file_name comments",
		).lean();
		const comments = photos.flatMap((photo) =>
			photo.comments
				.filter((comment) => comment.user_id.toString() === id)
				.map((comment) => ({
					_id: comment._id,
					comment: comment.comment,
					date_time: comment.date_time,
					photo_id: photo._id,
					photo_user_id: photo.user_id,
					file_name: photo.file_name,
				})),
		);

		response.json(comments);
	} catch (err) {
		response.status(400).json({ error: "Invalid user id" });
	}
});

router.get("/photosOfUser/:id", async (request, response) => {
	try {
		const { id } = request.params;

		const userExists = await User.exists({ _id: id });
		if (!userExists) {
			return response.status(400).json({ error: "User not found" });
		}

		const photos = await Photo.find({ user_id: id }).lean();

		const commentUserIds = new Set();
		photos.forEach((p) => {
			(p.comments || []).forEach((c) => {
				if (c.user_id) commentUserIds.add(c.user_id.toString());
			});
		});

		const commentUsers = await User.find(
			{ _id: { $in: [...commentUserIds] } },
			"_id first_name last_name",
		).lean();

		const userMap = new Map(commentUsers.map((u) => [u._id.toString(), u]));

		const result = photos.map((p) => ({
			_id: p._id,
			user_id: p.user_id,
			file_name: p.file_name,
			date_time: p.date_time,
			comments: (p.comments || []).map((c) => ({
				_id: c._id,
				comment: c.comment,
				date_time: c.date_time,
				user: userMap.get(c.user_id.toString()) || {
					_id: c.user_id,
					first_name: "",
					last_name: "",
				},
			})),
		}));

		response.json(result);
	} catch (err) {
		response.status(400).json({ error: "Invalid user id" });
	}
});

module.exports = router;
