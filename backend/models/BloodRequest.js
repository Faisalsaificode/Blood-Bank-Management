const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientName: {
    type: String,
    required: [true, 'Patient name is required']
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  unitsRequired: {
    type: Number,
    required: true,
    min: [1, 'Minimum 1 unit required']
  },
  unitsApproved: {
    type: Number,
    default: 0
  },
  urgency: {
    type: String,
    enum: ['normal', 'urgent', 'critical'],
    default: 'normal'
  },
  purpose: {
    type: String,
    required: [true, 'Purpose is required'],
    enum: ['surgery', 'accident', 'disease', 'delivery', 'other']
  },
  purposeDetails: {
    type: String
  },
  hospital: {
    name: { type: String, required: true },
    address: { type: String, required: true },
    doctorName: { type: String, required: true },
    doctorPhone: { type: String, required: true }
  },
  requiredDate: {
    type: Date,
    required: [true, 'Required date is mandatory']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'partially_approved', 'rejected', 'fulfilled', 'cancelled'],
    default: 'pending'
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  processedDate: {
    type: Date
  },
  rejectionReason: {
    type: String
  },
  documents: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  prescription: {
    type: String
  },
  priority: {
    type: Number,
    default: 0
  },
  notes: {
    type: String
  },
  fulfilledDate: {
    type: Date
  }
}, {
  timestamps: true
});


bloodRequestSchema.pre('save', function(next) {
  const urgencyWeight = { critical: 100, urgent: 50, normal: 10 };
  const daysUntilRequired = Math.ceil((this.requiredDate - new Date()) / (1000 * 60 * 60 * 24));
  this.priority = urgencyWeight[this.urgency] + (100 - Math.min(daysUntilRequired, 100));
  next();
});


bloodRequestSchema.statics.getPendingByBloodGroup = async function() {
  return await this.aggregate([
    { $match: { status: { $in: ['pending', 'approved'] } } },
    {
      $group: {
        _id: '$bloodGroup',
        totalRequests: { $sum: 1 },
        totalUnits: { $sum: '$unitsRequired' },
        urgentCount: {
          $sum: { $cond: [{ $in: ['$urgency', ['urgent', 'critical']] }, 1, 0] }
        }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
