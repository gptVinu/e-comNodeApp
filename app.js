const express = require("express");
const app = express();

//system modules imports
const path = require("path");

//module imports are here
const shopModule = require("./routes/Admin");
const productsModule = require("./routes/products");
const pageNotFoundModule = require("./routes/pageNotFound");
const authModule = require("./routes/auth");

//mongo db methodsn& users imports
// const mongoConnect = require('./utils/database');
const User = require('./models/user');

//using mongoos here
const mongoose = require('mongoose');
const session = require('express-session');
const MongoDbStore = require('connect-mongodb-session')(session);
const csrf = require('csurf');
const flash = require('connect-flash');
const multer = require('multer');

// Load environment variables
require('dotenv').config();

const fileStorage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,'images');
    },filename:(req,file,cb)=>{
        cb(null,file.originalname);
    }
});
const fileFilter = (req,file,cb)=>{
    if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg'){
        cb(null,true);
    }else{
        cb(null,false);
    }
};

//middleware body content parser
app.use(express.urlencoded({extended:false}));
app.use(multer({storage:fileStorage,fileFilter:fileFilter}).single("image"));

//static files middleware for CSS
app.use(express.static(path.join(__dirname,'public')));
app.use('/images',express.static(path.join(__dirname,'images')));

const MONGODB_URI = process.env.MONGODB_URI;

const csrfProtection = csrf();

const store = new MongoDbStore({
    uri: MONGODB_URI,
    collection: 'sessions'
});

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: store
}));
app.use(csrfProtection);
app.use(flash());

app.use((req,res,next)=>{
    if(!req.session.user){
        return next();
    }
    User.findById(req.session.user._id)
    .then(user=>{
        req.user = user,
        next();
    })
    .catch(err=>console.log(err));
})

app.use((req, res, next) => {
    res.locals.errorMessage = req.flash('error');
    next();
});

app.use((req,res,next)=>{
    res.locals.isAuthenticated = req.session.isLoggedIn;
    res.locals.csrfToken = req.csrfToken();
    next();
})

//ejs imports
app.set('view engine','ejs');
app.set('views','views');

app.use(shopModule);
app.use(productsModule);
app.use(authModule);
app.use(pageNotFoundModule);

mongoose
    .connect(MONGODB_URI)
    .then(result=>{
        app.listen(5000);
    })
    .catch(err=>{
        console.log(err);
    });