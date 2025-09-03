var express = require("express");
var router = express.Router();
var path = require("path");
const fs = require("fs");
var productHelper = require("../helpers/product-helpers");

/* GET users listing. */
router.get("/", function (req, res, next) {
  productHelper.getALLProducts().then((products) => {
    res.render("admin/view-products", { admin: true, products });
  });
});

router.get("/add-product", function (req, res) {
  res.render("admin/add-product");
});
router.post("/add-product", function (req, res) {
  productHelper.addProduct(req.body, (id) => {
    const image = req.files?.Image;
    if (image) {
      const folderPath = path.join(
        __dirname,
        "../public/images/product-images"
      );
      const savePath = path.join(folderPath, id + ".jpg");

      // ✅ Ensure folder exists
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }

      image.mv(savePath, (err) => {
        if (err) {
          console.error("❌ Image upload failed:", err);
        } else {
          console.log("✅ Image uploaded to:", savePath);
        }
        res.redirect("/admin");
      });
    } else {
      console.log("⚠️ No image uploaded");
      res.redirect("/admin");
    }
  });
});

router.get("/delete-product/:id", function (req, res) {
  let proId = req.params.id;
  productHelper.deleteProduct(proId).then(() => {
    res.redirect("/admin");
  });
});

router.get("/edit-product/:id", function (req, res) {
  let proId = req.params.id;
  productHelper.getProductDetails(proId).then((product) => {
    res.render("admin/edit-product", { product });
  });
});

router.post("/edit-product/:id", function (req, res) {
  let proId = req.params.id;
  let image = req.files.Image;
  productHelper.updateProduct(proId, req.body).then(() => {
    res.redirect("/admin");
    if (image) {
      const folderPath = path.join(
        __dirname,
        "../public/images/product-images"
      );
      const savePath = path.join(folderPath, proId + ".jpg");
      image.mv(savePath);
    }
  });
});

module.exports = router;
