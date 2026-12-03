import mongoose from 'mongoose';

const itineraryStepSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    desc: { type: String, default: '' }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    ownerId: {
      type: String,
      required: true,
      index: true
    },
    bookingRef: {
      type: String,
      required: true,
      unique: true
    },
    packageId: { type: String, required: true },
    isCustom: { type: Boolean, default: false },
    title: { type: String, required: true },
    location: { type: String, required: true },
    country: { type: String, default: '' },
    category: { type: String, default: 'International' },
    type: { type: String, default: 'Custom' },
    days: { type: Number, required: true },
    nights: { type: Number, required: true },
    image: { type: String, default: '' },
    coordinates: { type: [Number], default: [] },
    itinerary: { type: [itineraryStepSchema], default: [] },
    price: { type: Number, required: true },
    basePricePerGuest: { type: Number, default: 0 },
    travelDate: { type: String, required: true },
    adults: { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    roomTier: { type: String, default: 'Comfort 4-Star' },
    includeInsurance: { type: Boolean, default: true },
    includeTransfers: { type: Boolean, default: true },
    travelerName: { type: String, required: true },
    travelerEmail: { type: String, required: true },
    travelerPhone: { type: String, default: '' },
    specialRequests: { type: String, default: '' },
    status: { type: String, default: 'Confirmed' },
    bookedAt: { type: Number, default: () => Date.now() }
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
