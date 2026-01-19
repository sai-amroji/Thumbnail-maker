import mongoose from 'mongoose'

const connectDB= async ()=>{
    try {
        mongoose.connection.on('connected',()=> console.log('mongodb connected'))
        await mongoose.connect(process.env.MONGODB_URI as string)
    } catch (error) {
        console.error('error connecing to mongodb',error)
    }
}

export default connectDB;

