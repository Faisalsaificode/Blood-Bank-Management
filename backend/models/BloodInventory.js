const mongoose = require('mongoose');

const bloodInventorySchema = new mongoose.Schema({
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  units: {
    type: Number,
    required: true,
    min: [0, 'Units cannot be negative'],
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  minimumThreshold: {
    type: Number,
    default: 10
  },
  maximumCapacity: {
    type: Number,
    default: 500
  }
}, {
  timestamps: true
});


bloodInventorySchema.statics.getInventorySummary = async function() {
  return await this.aggregate([
    {
      $group: {
        _id: null,
        totalUnits: { $sum: '$units' },
        bloodGroups: {
          $push: {
            bloodGroup: '$bloodGroup',
            units: '$units',
            status: {
              $cond: [
                { $lt: ['$units', '$minimumThreshold'] },
                'critical',
                { $cond: [{ $lt: ['$units', { $multiply: ['$minimumThreshold', 2] }] }, 'low', 'sufficient'] }
              ]
            }
          }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('BloodInventory', bloodInventorySchema);
