const mongoose = require("mongoose");
require("dotenv").config();

const dbConnect = async () => {
	try {
		if (!process.env.DB_URL) {
			throw new Error("DB_URL environment variable is required");
		}

		await mongoose.connect(process.env.DB_URL);
		console.log("Successfully connected to MongoDB Atlas!");
	} catch (error) {
		console.log("Unable to connect to MongoDB Atlas!");
		console.error(error);
	}
};

module.exports = dbConnect;
