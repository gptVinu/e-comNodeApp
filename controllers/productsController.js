//import for the products display
const Product = require('../models/shopModel');
const User = require('../models/user');
const Order = require('../models/order');
const mongodb = require('mongodb');
const order = require('../models/order');
const ObjectId = mongodb.ObjectId;

const fs = require('fs');
const path = require('path');

const PDFDocument = require('pdfkit');
const ITEMS_PER_PAGE = 3;

//payment section
const stripe = require('stripe')(process.env.STRIPE_KEY);

//view home page controller
exports.onHome = (req,res,next)=>{
    const page = +req.query.page || 1;
    let totalItems;

    Product.find().countDocuments().then(numProducts =>{
        totalItems = numProducts;
        return Product.find()
            .skip((page - 1) * ITEMS_PER_PAGE)
            .limit(ITEMS_PER_PAGE)
    }).then(products =>{
        res.render('MyShop/index',{
            pageTitle: 'Shop',
            currentPage : 'shopPage',
            products: products,
            // isAuthenticated : req.session.isLoggedIn,
            // csrfToken : req.csrfToken()

            totalProducts : totalItems,
            currentPage : page,
            hasNextPage : ITEMS_PER_PAGE * page < totalItems,
            hasPreviousPage : page > 1,
            nextPage : page + 1,
            previousPage : page - 1,
            lastPage : Math.ceil(totalItems / ITEMS_PER_PAGE)
        })
    })
    .catch(err=>console.log(err));
};

//view products controller
exports.getProducts = (req,res,next)=>{
    const page = +req.query.page || 1;
    let totalItems;

    Product.find().countDocuments().then(numProducts =>{
        totalItems = numProducts;
        return Product.find()
            .skip((page - 1) * ITEMS_PER_PAGE)
            .limit(ITEMS_PER_PAGE)
    }).then(products =>{
        res.render('MyShop/product-list',{
            pageTitle:'Products',
            currentPage: 'productsPage',
            products: products,
            isAuthenticated : req.session.isLoggedIn,

            totalProducts : totalItems,
            currentPage : page,
            hasNextPage : ITEMS_PER_PAGE * page < totalItems,
            hasPreviousPage : page > 1,
            nextPage : page + 1,
            previousPage : page - 1,
            lastPage : Math.ceil(totalItems / ITEMS_PER_PAGE)
        })
    })
    .catch(err=>console.log(err));
};

//get a single product based on the ID
exports.getProduct = (req,res,next) => {
    const prodId = req.params.productId;
    Product.findById(prodId)
    .then(product=>{
        res.render('MyShop/product-detail',{
            pageTitle: product.p_name,
            currentPage: 'productsPage',
            product: product,
            isAuthenticated : req.session.isLoggedIn
        });
    })
    .catch(err=>console.log(err));
}

//view cart page controller
exports.getCart = (req,res,next)=>{
    if (!req.user) {
        return res.redirect('/admin/login');
    }
    req.user
        .populate('cart.items.productId')
        // .execPopulate()
        .then(user =>{
            const products = user.cart.items;
            res.render('MyShop/cart',{
                pageTitle:'Cart',
                currentPage: 'cartPage',
                products : products,
                isAuthenticated : req.session.isLoggedIn               
            });
        })
        .catch(err=>console.log(err));
}

exports.getCheckout = (req,res,next) =>{
    if (!req.user) {
        return res.redirect('/admin/login');
    }
    let products;
    let total = 0;
    req.user
        .populate('cart.items.productId')
        // .execPopulate()
        .then(user =>{
            products = user.cart.items;
            total = 0;
            products.forEach(p =>{
                total += p.quantity * p.productId.price;
            })

            return stripe.checkout.sessions.create({
                payment_method_types : ['card'],
                line_items : products.map(p=>{
                    return {
                        price_data: {
                            currency: 'usd',
                            product_data: {
                                name: p.productId.name,
                                description: p.productId.description,
                            },
                            unit_amount: p.productId.price * 100, // Convert to cents
                        },
                        quantity: p.quantity,
                    };
                }),
                mode: 'payment',
                success_url : req.protocol + '://' + req.get('host') + '/checkout/success', 
                cancel_url : req.protocol + '://' + req.get('host') + '/checkout/cancel',
            });
        })
        .then(session => {
            res.render('MyShop/checkout',{
                pageTitle:'Checkout',
                currentPage: 'checkoutPage',
                products : products,
                user : {email:req.user.email},
                isAuthenticated : req.session.isLoggedIn,  
                totalSum : total,
                sessionId : session.id             
            });
        })
        .catch(err=>console.log(err));
}
exports.postCheckout = (req, res, next) => {
    const paymentMethod = req.body.paymentMethod;
    if (paymentMethod === 'cash') {
        // Handle Cash on Delivery
        req.user
            .populate('cart.items.productId')
            .then(user => {
                const products = user.cart.items.map(i => {
                    return { quantity: i.quantity, product: { ...i.productId._doc } };
                });
                const order = new Order({
                    user: {
                        email: req.user.email,
                        userId: req.user,
                    },
                    products: products,
                });
                return order.save();
            })
            .then(() => {
                return req.user.clearCart();
            })
            .then(() => {
                res.redirect('/orders');
            })
            .catch(err => console.log(err));
    } else {
        // Handle Stripe Payment (handled in the frontend)
        res.redirect('/checkout');
    }
};

exports.postCart = (req,res,next)=>{
    const prodId = req.body.productId;
    Product.findById(prodId)
    .then(product=>{
        return req.user.addToCart(product);
    })
    .then(result=>{
        console.log(result);
        res.redirect('/cart');
    })
    .catch(err=>{
        console.log(err);
    });
}
exports.postCartDeleteProduct = (req,res,next)=>{
    const prodId = req.body.productId;
    req.user
    .removeFromCart(prodId)
        .then(result=>{
            res.redirect('/cart');
        })
        .catch(err=>console.log(err));
}

//creating the orrders
exports.getCheckoutSuccess = (req,res,next)=>{
    req.user
        .populate('cart.items.productId')
        // .execPopulate()
        .then(user =>{
            const products = user.cart.items.map(i =>{
                return {quantity : i.quantity, product : { ...i.productId._doc}};
            });
            const order = new Order({
                user : {
                    email : req.user.email,
                    userId : req.user
                },
                products : products
            });
            return order.save();
        })
    .then(result=>{
        return req.user.clearCart();
    })
    .then(()=>{
        res.redirect('/orders');
    })
    .catch(err=>console.log(err));
}

//view orders page controller
exports.getOrder = (req,res,next)=>{
    Order.find({'user.userId':req.user._id})
    .then(orders=>{
        res.render('MyShop/orders',{
            pageTitle:'Orders',
            currentPage: 'orderPage',
            orders : orders,
            isAuthenticated : req.session.isLoggedIn
        })
    })
    .catch(err=>console.log(err));
}

//-------------
exports.postCompleteOrder = (req, res, next) => {
    const orderId = req.body.orderId;
    if (!ObjectId.isValid(orderId)) {
        // Handle invalid ID gracefully
        return res.redirect('/orders');
    }

    Order.deleteOne({ _id: orderId, 'user.userId': req.user._id })
        .then(result => {
            res.redirect('/orders');
        })
        .catch(err => {
            console.log(err);
            res.redirect('/orders');
        });
};

//---------getInvoice
exports.getInvoice = (req,res,next) => {
    const orderId = req.params.orderId;
    Order.findById(orderId).then(order => {
        if (!order){
            return next(new Error('No order available!'));
        }
        if(order.user.userId.toString() !== req.user._id.toString()){
            return next(new Error('Unauthorized access'));
        }
        const invoiceName = 'invoice-' + orderId + '.pdf';
        const invoicePath = path.join('data','invoices',invoiceName);
        // => OPTION - 1
        // fs.readFile(invoicePath,(err,data) => {
        //     if(err){
        //         return next(err);
        //     }
        //     res.setHeader('Content-type','application/pdf');
        //     res.setHeader('Content-Disposition','inline; filename="' + invoiceName + '"');
        //     res.send(data);
        // });

        // => OPTION - 2
        //another method to read the file using the streaming...
        // const file = fs.createReadStream(invoicePath);
        // res.setHeader('Content-type','application/pdf');
        // res.setHeader('Content-Disposition','inline; filename="' + invoiceName + '"');
        // file.pipe(res);

        // => OPTION - 3 (create pdf using pdfkit)
        const pdfDoc = new PDFDocument();
        
        res.setHeader('Content-type','application/pdf');
        res.setHeader('Content-Disposition','inline; filename="' + invoiceName + '"');
    
        // pdfDoc.pipe(fs.createReadStream(invoicePath));
        pdfDoc.pipe(res);

        pdfDoc.fontSize(26).text('Invoice', { underline: true });
        pdfDoc.text('-----------------------');
        pdfDoc.fontSize(14).text('Order ID: ' + orderId);
        pdfDoc.text('User Email: ' + order.user.email);
        pdfDoc.text('-----------------------');
        let totalPrice = 0;
        order.products.forEach(prod => {
            const prodTotal = prod.quantity * prod.product.price;
            totalPrice += prodTotal;
            pdfDoc.text(
                prod.product.name +
                ' - ' +
                prod.quantity +
                ' x ' +
                prod.product.price +
                ' = Rs.' +
                prodTotal
            );
        });
        pdfDoc.text('-----------------------');
        pdfDoc.fontSize(16).text('Total Price: Rs.' + totalPrice);
        pdfDoc.text('This is a computer generated invoice.');
        pdfDoc.end();

    }).catch(err => next(err));
}