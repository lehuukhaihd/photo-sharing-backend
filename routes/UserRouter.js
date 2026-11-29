const express = require("express");
const User = require("../db/userModel");
const router = express.Router();

router.get("/list", async (req, res) => {
	try {
		const users = await User.find(
			{},
			{ _id: 1, first_name: 1, last_name: 1 },
		).lean();
		res.json(users);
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
