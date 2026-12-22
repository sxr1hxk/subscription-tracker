import mongoose from 'mongoose';

let connection;

export function connectDb() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');

  connection ??= mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .catch((error) => {
      connection = undefined;
      throw error;
    });

  return connection;
}
