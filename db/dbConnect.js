const mongoose = require("mongoose");
require("dotenv").config();
DB_URL = async function dbConnect() {
	mongoose
		.connect(
			process.env.DB_URL ||
				"mongodb+srv://lehuukhai34_db_user:zyzjeeEU4pnMkmBz@cluster0.cxyhyel.mongodb.net/photo-sharing?retryWrites=true&w=majority",
		)
		.then(() => {
			console.log("Successfully connected to MongoDB Atlas!");
		})
		.catch((error) => {
			console.log("Unable to connect to MongoDB Atlas!");
			console.error(error);
		});
};

module.exports = dbConnect;
