const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const productSchema = new Schema({
    name : {
        type : String,
        required : true
    },
    price : {
        type : Number,
        required : true
    },
    description : {
        type : String,
        required : true
    },
    imageUrl : {
        type : String,
        required : true
    },
    userId : {
        type : Schema.Types.ObjectId,
        ref : 'User',
        required : true
    }
});

module.exports = mongoose.model('Product', productSchema);


// const getDb = require('../utils/database').getDb;
// const mongodb = require('mongodb');

// class Product {
//     constructor(name,price,description,imageUrl,id,userId){
//         this.p_name = name;
//         this.p_price = price;
//         this.p_description = description;
//         this.p_imageUrl = imageUrl;
//         this._id = id;  // this._id = id ? new mongodb.objectId(id) : null;
//         //Note: we can convert the _id into the object here itself to avoid the repetition of the code
//         this.userId = userId;
//     }


//     save(){
//         const db = getDb();
//         let dbOp;
//         console.log('Form Data : ', this);
//         if(this._id){
//             dbOp = db.collection('products')
//             .updateOne({_id : new mongodb.ObjectId(this._id)},{ $set : this })
//         } else{
//             dbOp = db.collection('products').insertOne(this)
//         }
//         return dbOp
//         .then(result=>{
//             console.log(result);
//         })
//         .catch(err=>{
//             console.log(err);
//         });
//     }

//     static fetchAll() {
//         const db = getDb();
//         return db.collection('products').find().toArray()
//     }

//     static findById(prodId){
//         const db = getDb();
//         return db.collection('products').find({ _id : new mongodb.ObjectId(prodId)})
//         .next()
//         .then(Products=>{
//             console.log(Products);
//             return Products
//         })
//         .catch(err=>{
//             console.log(err);
//         });
//     }

//     static deleteById(id){
//         const db = getDb();
//         return db.collection('products').deleteOne({_id : new mongodb.ObjectId(id)});
//     }
// }   

// module.exports = Product;