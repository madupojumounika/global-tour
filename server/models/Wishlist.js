import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema(
  {
    ownerId: {
      type: String,
      required: true,
      unique: true
    },
    ids: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

export default mongoose.model('Wishlist', wishlistSchema);
