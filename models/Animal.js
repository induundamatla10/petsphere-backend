const mongoose = require('mongoose');

const AnimalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  breed: String,
  age: String,
  emoji: String,
  health: String,
  activity: String,
  location: String,
  parent: String,
  parentPhone: String,
  adoptionStatus: { type: String, default: 'available' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Animal', AnimalSchema);