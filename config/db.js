const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "controleavaria",
    });
    console.log("🚀 MongoDB Conectado:", conn.connection.host);
  } catch (err) {
    console.error("Erro ao conectar MongoDB:", err);
    process.exit(1);
  }
};

module.exports = connectDB;
