const mongoose = require('mongoose');
const { schema } = require('./shopModel');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    email : {type : String, required : true},
    password : {type :String, required : true},
    resetToken : String,
    resetTokenExpiration : Date,
    cart : {
        items : [{
            productId : {type : Schema.Types.ObjectId, ref : 'Product', required : true}, 
            quantity : {type : Number, required : true}
        }]
    }
});

//creating my own function/method
userSchema.methods.addToCart = function(product){
    if (!this.cart) {
            this.cart = { items: [] };
        }
        if (!Array.isArray(this.cart.items)) {
            this.cart.items = [];
        }

        const cartProductIndex = this.cart.items.findIndex(cp=>{
            return cp.productId.toString() === product._id.toString();
        })

        let newQuantity = 1;
        const updatedCartItems = [...this.cart.items];

        if (cartProductIndex >= 0){
            newQuantity = this.cart.items[cartProductIndex].quantity + 1;
            updatedCartItems[cartProductIndex].quantity = newQuantity;
        } else{
            updatedCartItems.push({productId : product._id, quantity : newQuantity});
        }

        const updatedCart = {
            items : updatedCartItems
        };
        this.cart = updatedCart;
        return this.save();
}

//method of remove item from cart
userSchema.methods.removeFromCart = function(productId){
    const updatedCartItems = this.cart.items.filter(item=>{
        return item.productId.toString() !== productId.toString();
    });
    this.cart.items = updatedCartItems;
    return this.save();
}

//method for empty the cart
userSchema.methods.clearCart = function(){
    this.cart = {items : []};
    return this.save();
}

module.exports = mongoose.model('User', userSchema);
