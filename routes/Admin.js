const express = require("express");
const routers = express.Router();

//importing the controllers of get & post add products
const  AddProductController = require('../controllers/AdminController');
const adminController = require('../controllers/AdminController');

const isAuth = require('../middleware/is-auth');

routers.get('/admin/add-products', isAuth, AddProductController.getAddProducts);
routers.post('/admin/add-products', isAuth, AddProductController.postAddProducts);

routers.get('/admin/edit-product/:productId', isAuth, AddProductController.getEditProducts); //for getting data
routers.post('/admin/edit-product', isAuth, AddProductController.postEditProducts); //for update button => Posting data

// routers.post('/admin/delete-products', isAuth, adminController.postDeleteProduct);
routers.delete('/admin/product/:productId', isAuth, adminController.deleteProduct); //using JSON async

routers.get('/admin/products', isAuth, adminController.getAdminProducts);

module.exports = routers;