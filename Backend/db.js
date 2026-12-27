const mongoose = require('mongoose');
const { MONGO_URI } = require('./config');

mongoose.set('strictQuery', false);

const connectToMongo = async () => {
    try {
        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('connected to mongoose successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
    }
};

module.exports = connectToMongo;