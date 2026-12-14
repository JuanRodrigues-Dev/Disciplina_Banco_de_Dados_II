import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  await mongoose.connect(uri);
  console.log('Conectado com o MongoDB');
  return mongoose;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('Conexão com o MongoDB encerrada');
  }
}

export default mongoose;
