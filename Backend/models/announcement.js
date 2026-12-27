const mongoose = require('mongoose');
const { Schema } = mongoose;

const AnnouncementSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    enum: ['General', 'Mess', 'Event', 'Urgent', 'Maintenance'],
    default: 'General',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admins',
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

mongoose.pluralize(null);
module.exports = mongoose.models.announcement || mongoose.model('announcement', AnnouncementSchema);
