const user = require("../models/user");
const bcrypt = require("bcrypt");
const UserCart = require("../models/userCart");
const mongoose = require("mongoose");

module.exports = {
  doSignup: async (userData) => {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const newUser = new user({
      username: userData.username,
      email: userData.email,
      password: hashedPassword,
    });
    const savedUser = await newUser.save();
    return savedUser;
  },

  doLogin: async (userData) => {
    const findUser = await user.findOne({ email: userData.email });
    if (findUser) {
      const match = await bcrypt.compare(userData.password, findUser.password);

      if (match) {
        return { status: true, user: findUser };
      } else {
        return { status: false, message: "Invalid Password" };
      }
    } else {
      return { status: false, message: "User not found" };
    }
  },

  addToCart: async (proId, userId) => {
    try {
      let userCart = await UserCart.findOne({ userId });

      if (userCart) {
        // Check if product already exists in cart
        const productIndex = userCart.products.findIndex(
          (item) => item.productId.toString() === proId
        );

        if (productIndex !== -1) {
          // Product exists, increment quantity
          userCart.products[productIndex].quantity += 1;
        } else {
          // Product doesn't exist, add new item
          userCart.products.push({ productId: proId });
        }

        await userCart.save();
      } else {
        // If user has no cart yet, create one
        const newCart = new UserCart({
          userId,
          products: [{ productId: proId }],
        });

        await newCart.save();
      }

      return { status: true };
    } catch (err) {
      console.error("Add to cart error:", err);
      return { status: false, message: "Failed to add to cart" };
    }
  },

  getCartProducts: async (userId) => {
    const cartItems = await UserCart.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
        },
      },
      {
        $unwind: "$products",
      },
      {
        $lookup: {
          from: "products", // Collection name (usually plural and lowercase)
          localField: "products.productId",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $project: {
          _id: 0,
          productId: "$productDetails._id",
          name: "$productDetails.name",
          description: "$productDetails.description",
          price: "$productDetails.price",
          quantity: "$products.quantity",
        },
      },
    ]);

    return cartItems;
  },
};
