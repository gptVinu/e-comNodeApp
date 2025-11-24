const express = require("express");
const routers = express.Router();

//importing controller
const productController = require('../controllers/productsController');
const isAuth = require('../middleware/is-auth');

routers.get('/',productController.onHome);
routers.get('/products',productController.getProducts);
routers.get('/products/:productId',productController.getProduct);
routers.get('/cart', isAuth, productController.getCart);
routers.post('/cart',isAuth, productController.postCart);
routers.post('/cart-delete-item', isAuth, productController.postCartDeleteProduct);
routers.get('/orders', isAuth, productController.getOrder);
// routers.post('/create-order',isAuth, productController.postOrder); //replace by '/checkout/success'
routers.post('/delete-order',isAuth, productController.postCompleteOrder);

routers.get('/orders/:orderId',isAuth,productController.getInvoice);

routers.get('/checkout',isAuth,productController.getCheckout);
routers.post('/checkout',isAuth,productController.postCheckout);

routers.get('/checkout/success',isAuth,productController.getCheckoutSuccess);

routers.get('/checkout/cancel',isAuth, productController.getCheckoutSuccess);

module.exports = routers;