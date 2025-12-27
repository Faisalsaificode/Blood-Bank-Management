const mongoose = require('mongoose');

const bloodDonationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  units: {
    type: Number,
    required: true,
    min: [1, 'Minimum 1 unit required'],
    max: [2, 'Maximum 2 units allowed per donation']
  },
  donationDate: {
    type: Date,
    default: Date.now
  },
  scheduledDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['scheduled', 'pending', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  healthCheckup: {
    bloodPressure: {
      systolic: Number,
      diastolic: Number
    },
    hemoglobin: Number,
    weight: Number,
    temperature: Number,
    pulse: Number,
    isEligible: { type: Boolean, default: false },
    remarks: String
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  approvalDate: {
    type: Date
  },
  rejectionReason: {
    type: String
  },
  certificate: {
    issued: { type: Boolean, default: false },
    certificateNumber: String,
    issuedDate: Date
  },
  location: {
    type: String,
    default: 'Main Blood Bank Center'
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});


bloodDonationSchema.pre('save', function(next) {
  if (this.status === 'completed' && !this.certificate.certificateNumber) {
    this.certificate.certificateNumber = `DON-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    this.certificate.issued = true;
    this.certificate.issuedDate = new Date();
  }
  next();
});


bloodDonationSchema.statics.getDonationStats = async function(startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        status: 'completed',
        donationDate: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$bloodGroup',
        totalDonations: { $sum: 1 },
        totalUnits: { $sum: '$units' }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

module.exports = mongoose.model('BloodDonation', bloodDonationSchema);
