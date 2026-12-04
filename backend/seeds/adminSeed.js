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

// FETCH FROM DOT ENV
const dotenv = require("dotenv");
dotenv.config();
const adminUsername = process.env.ADMIN_USERNAME;
const adminPassword = process.env.ADMIN_PASSWORD;

// CREATE DB ADMIN USER SCHEMA
const adminSchema = new mongoose.Schema(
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

adminSchema.plugin(passportLocalMongoose);
const AdminUser = mongoose.model("AdminUser", adminSchema);

// CREATE ADMIN ACCOUNT
console.log("Attempting to create an Admin Account");
const adminAccount = {
  username: adminUsername,
  isAdmin: true,
};

try {
  async function createAdminAccount() {
    const adminAccountVar = await AdminUser.register(
      adminAccount,
      adminPassword,
    );
  }
  createAdminAccount().then(() => {
    console.log("Admin Account created");
    mongoose.connection.close();
  });
} catch (e) {
  console.log(e);
}
