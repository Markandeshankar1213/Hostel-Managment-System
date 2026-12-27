const mongoose = require('mongoose');
const { Schema } = mongoose;

const MessSchema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  room: {
    type: String,
    required: true,
  },
  total: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  used: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  last: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  status: {
    type: String,
    enum: ['Active', 'Paused'],
    default: 'Active',
  },
  activeFrom: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

mongoose.pluralize(null);
module.exports = mongoose.models.messbill || mongoose.model('messbill', MessSchema);
