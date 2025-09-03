// models/userCart.js
const mongoose = require('mongoose');

const userCartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming you have a User model
    required: true // telling mongoose dont allow cart without a user
  },
  products: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true   
      },
      quantity: {
        type: Number, 
        default: 1
      }
    }
  ]
});

module.exports = mongoose.model('UserCart', userCartSchema);
