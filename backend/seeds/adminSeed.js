// RUN ON FIRST EXECUTION FOR ADMIN ACCOUNT - DOCKER

// CONNECT TO DB
const mongoose = require("mongoose");

async function db_function() {
  await mongoose.connect("mongodb://127.0.0.1:27017/cheersapp_db");
  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
  console.log("cheersapp_db is Connected");
}

db_function().catch((err) => {
  console.log(err);
});

const passportLocalMongoose = require("passport-local-mongoose");

// const User = require("../models/dbUsers");

// FETCH FROM DOT ENV
const dotenv = require("dotenv");
dotenv.config();
const adminUsername = process.env.ADMIN_USERNAME;
const adminPassword = process.env.ADMIN_PASSWORD;

// CREATE DB ADMIN USER SCHEMA
const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    isAdmin: {
      type: Boolean,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

UserSchema.plugin(passportLocalMongoose);
const User = mongoose.model("User", UserSchema);

// CREATE ADMIN ACCOUNT
const createAdmin = async () => {
  if (!adminUsername || !adminPassword) {
    console.error(
      "Missing ADMIN_USERNAME or ADMIN_PASSWORD environment variables.",
    );
    process.exitCode = 1;
    return;
  }

  try {
    const ifAdmin = await User.exists({ isAdmin: true });

    if (ifAdmin) {
      console.log("Admin account already exists. Skipping.");
      return;
    }

    console.log("Attempting to create an Admin Account...");
    const adminAccount = new User({
      username: adminUsername,
      isAdmin: true,
    });

    await User.register(adminAccount, adminPassword);
    console.log("Admin Account created.");
  } catch (e) {
    console.error("Failed to create admin account:", e);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};
createAdmin();
