const Product = require('../models/shopModel');
const mongodb = require('mongodb');
const ObjectId = mongodb.ObjectId;

const fileHelper = require('../utils/file');

exports.getAddProducts = (req,res,next)=>{
    Product.find({userId:req.user._id})
        .then((products)=>{
            res.render('admin/edit-product',{
                pageTitle:'Add Products',
                currentPage: 'admin/addProductsPage',
                products:products,
                editing:false,
                isAuthenticated : req.session.isLoggedIn
            })
        })
        .catch(err => {
            console.log(err);
            res.redirect('/');
        });
}

exports.postAddProducts = (req,res,next)=>{
    const name = req.body.productName;
    const image = req.file;
    const price = req.body.price;
    const description = req.body.description;
    
    if(!image){
        return res.status(422).render('admin/edit-product',{
            pageTitle:'Edit Products',
            currentPage: 'admin/editProductsPage',
            editing : editMode,
            product:product,
            isAuthenticated : req.session.isLoggedIn,
            errorMessage : 'Attached file is not an image'
        })
    }
    const imageUrl = image.path;

    const product = new Product({
        name : name,
        imageUrl:imageUrl, 
        price: price, 
        description : description,
        userId: req.user
    });
    product.save()
    .then((result)=>{
        console.log("Product added.")
        res.redirect('/products');
    })
    .catch(err=>console.log(err));  
}

exports.getEditProducts = (req,res,next)=>{
    const editMode = req.query.edit;
    if (!editMode){
        return res.redirect('/');
    }
    const prodId = req.params.productId;
    Product.findById(prodId)
    .then(product=>{
            if(!product){
                return res.redirect('/');
            }
            res.render('admin/edit-product',{
                pageTitle:'Edit Products',
                currentPage: 'admin/editProductsPage',
                editing : editMode,
                product:product,
                isAuthenticated : req.session.isLoggedIn
            })
        })
        .catch(err=>console.log(err));
}
exports.postEditProducts = (req,res,next)=>{
    const prodId = req.body.productId;
    const updatedName = req.body.productName;
    const image = req.file;
    const updatedPrice = req.body.price;
    const updatedDesc = req.body.description;

    Product.findById(prodId).then(product=>{
        if(product.userId.toString() !== req.user._id.toString()){
            return res.redirect('/');
        }
        product.name = updatedName;
        if(image){
            fileHelper.deleteFile(product.imageUrl);
            product.imageUrl = image.path;
        }
        product.price = updatedPrice;
        product.description = updatedDesc;
        return product.save()
        .then(result=>{
            console.log('Product Details Updated');
            res.redirect('/admin/products');
        });
    })
    .catch(err=>console.log(err));
}

exports.getAdminProducts = (req,res,next)=>{
    Product.find({userId:req.user._id})
        // .select('name price description imageUrl -_id')
        // .populate('userId','name')
        .then(products =>{
            // console.log(products);
            res.render('admin/products',{
                pageTitle:'Admin Products',
                currentPage: 'admin/updateProductPage',
                products: products,
                isAuthenticated : req.session.isLoggedIn
            });
        })
        .catch(err=>console.log(err));
}

// //delete the products
// exports.postDeleteProduct = (req,res,next)=>{
//     const id = req.body.productId;
//     Product.findById(id).then(product =>{
//         if (!product){
//             return next(new Error('Product not found !'));
//         }
//         fileHelper.deleteFile(product.imageUrl);
//         return Product.deleteOne({_id: id, userId: req.user._id})
        
//     }).then(result=>{
//         console.log("data deleted successfully.");
//         res.redirect('/admin/products');
//     }).catch(err=>console.log(err));  
// }

//delete the products using the async JSON req send
exports.deleteProduct = (req,res,next)=>{
    const id = req.params.productId;
    Product.findById(id).then(product =>{
        if (!product){
            return res.status(404).json({message:"Product Not Found !"});
        }
        fileHelper.deleteFile(product.imageUrl);
        return Product.deleteOne({_id: id, userId: req.user._id})
        
    }).then(result=>{
        console.log("Product deleted successfully.");
        res.status(200).json({message : "Success"});
    }).catch(err=>{
        res.status(500).json({message : "Deleting product failed"});
    });  
}