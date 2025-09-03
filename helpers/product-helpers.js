const Product = require("../models/product");

module.exports = {
  addProduct: async (product, callback) => {
    try {
      const savedProduct = await Product.create(product); // or new Product(product).save()
      callback(savedProduct._id);
    } catch (error) {
      console.error("❌ Error saving product:", error);
      callback(false);
    }
  },

  // helpers/product-helpers.js
  getALLProducts: async () => {
    try {
      // .lean() turns each document into a plain JS object
      const products = await Product.find({}).lean();
      return products;
    } catch (err) {
      console.error("❌ Error fetching products:", err);
      return [];
    }
  },

  deleteProduct: (proId) => {
    return new Promise((resolve, reject) => {
      Product.deleteOne({ _id: proId }).then((response) => {
        resolve(response);
      });
    });
  },
  getProductDetails: (proId) => {
    return new Promise((resolve, reject) => {
      Product.findOne({ _id: proId })
        .lean()
        .then((response) => {
          resolve(response);
        });
    });
  },

  updateProduct: (proId, proDetails) => {
    return new Promise((resolve, reject) => {
      Product.updateOne(
        { _id: proId },
        {
          $set: {
            name: proDetails.name,
            description: proDetails.description,
            price: proDetails.price,
          },
        }
      ).then((response) => {
        resolve(response);
      });
    });
  },
};
