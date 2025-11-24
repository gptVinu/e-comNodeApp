const bcrypt = require('bcryptjs');
const User = require('../models/user');
const crypto = require('crypto');
const {validationResult} = require('express-validator');

//importing the mail things
const nodemailer = require('nodemailer');
const sendGridTransort = require('nodemailer-sendgrid-transport');

const transporter = nodemailer.createTransport(sendGridTransort({
    auth: {
        api_key: process.env.NODEMAILER_API_KEY
    }
}));

exports.getLogin = (req,res,next)=>{
    res.render('auth/login',{
        pageTitle:'Login',
        currentPage: 'loginPage',
        oldInput : {email: '', password: ''}
    });
}

exports.getSignUp = (req,res,next)=>{
    res.render('auth/signUp',{
        pageTitle:'New User - SignUp',
        currentPage: 'loginPage',
        isAuthenticated : req.session.isLoggedIn,
        oldInput : {
            email : '',
            password : '',
            confirmPassword : ''
        }
    });
}
exports.postSignUp = (req,res,next)=>{
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body.confirmPassword;
    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        console.log(errors.array());
        return res.status(422).render('auth/signUp',{
        pageTitle:'New User - SignUp',
        currentPage: 'loginPage',
        errorMessage : errors.array()[0].msg,
        oldInput : {email:email, password: password, confirmPassword: confirmPassword}
    });
    }
    User.findOne({email:email})
    .then(userDoc=>{
        if(userDoc){
            req.flash('error', 'User already exists with this email!');
            return res.redirect('/admin/signup');
        }
        return bcrypt
        .hash(password,12)
        .then(hashedPassword=>{
            const user = new User({
                email:email,
                password:hashedPassword,
                cart: {items : []}
            });
            return user.save();
        })
        .then(result=>{
            res.redirect('/admin/login');
            return transporter.sendMail({
                to : email,
                from : 'gptvinu02@gmail.com',
                subject : 'SignedUp Succeeded !',
                html : '<h1>You Successfully SignedUp</h1>'
            });
        })
        .catch(err=>{
            console.error('Error sending email:', err);
            req.flash('error', 'There was an issue sending the confirmation email.');
            res.redirect('/admin/signup');
        });
    })
    .catch(err=>{console.log(err);})
}

exports.postLogin = (req,res,next)=>{
    const email = req.body.email;
    const password = req.body.password;

    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        console.log(errors.array());
        return res.status(422).render('auth/login',{
        pageTitle:'Login',
        currentPage: 'loginPage',
        errorMessage : errors.array()[0].msg,
        oldInput : {email:email, password:password}
    });
    }
    User.findOne({email:email})
    .then(user=>{
        if(!user){
            req.flash('error', 'Mismatched Credentials!');
            return res.redirect('/admin/login');
        }
        bcrypt
            .compare(password,user.password)
            .then(doMatch=>{
                if (doMatch){
                    req.session.isLoggedIn = true;
                    req.session.user = { _id: user._id }; 
                    req.user = user;
                    return req.session.save((err)=>{
                        console.log(err);
                        res.redirect('/');
                    });
                }
                req.flash('error', 'Invalid email or password!');
                return res.redirect('/admin/login');
            })
            .catch(err=>{console.log(err);})
    })
    .catch(err=>console.log(err));
}

// Note: Some additional intructions
// --> const isLoggedIn = req.get('Cookie').trim().split('=')[1] === 'true';
// --> res.setHeader('Set-Cookie','loggedIn=true; HttpOnly');

exports.postLogOut = (req,res,next)=>{
    req.session.destroy((err)=>{
        console.log(err);
        res.redirect('/');
    });
}

exports.getResetPassword = (req,res,next)=>{
    res.render('auth/reset',{
        pageTitle:'Reset Password',
        currentPage: 'loginPage',
    });
}

exports.postResetPassword = (req,res,next)=>{
    crypto.randomBytes(32,(err,buffer)=>{
        if(err){
            console.log(err);
            return res.redirect('/reset');
        }
        const token = buffer.toString('hex');
        const email = req.body.email;
        User.findOne({email:email})
        .then(user=>{
            if(!user){
                req.flash('error','No account found with this email !');
                return res.redirect('/reset');
            }
            user.resetToken = token;
            user.resetTokenExpiration = Date.now() + 3600000;
            return user.save();
        })
        .then(result=>{
            res.redirect('/');
            return transporter.sendMail({
                to : req.body.email,
                from : 'gptvinu02@gmail.com',
                subject : 'Reset Password !',
                html : `
                    <p>You requested password reset</p>
                    <br>
                    <p>Click this <a href="http://localhost:5000/reset/${token}">link</a> to reset your password.</p>
                `
            });
        })
        .catch(err=>{
            console.log(err);
        })
    })
}

exports.getNewPassword = (req,res,next)=>{
    const token = req.params.token;
    User.findOne({resetToken:token, resetTokenExpiration: {$gt : Date.now()}})
        .then(user=>{
            res.render('auth/new-password',{
                pageTitle:'Update Password',
                currentPage: 'loginPage',
                userId : user._id.toString(),
                passwordToken : token
            });
        })
        .catch(err=>{
            console.log(err);
        }
    );
}

exports.postNewPassword = (req,res,next)=>{
    const NewPassword = req.body.password;
    const userId = req.body.userId;
    const passwordToken = req.body.passwordToken;
    let resetUser;

    User.findOne({resetToken:passwordToken, resetTokenExpiration : {$gt : Date.now()}, _id:userId})
    .then(user=>{
        resetUser = user;
        return bcrypt.hash(NewPassword,12);
    })
    .then(hashedPassword=>{
        resetUser.password = hashedPassword;
        resetUser.resetToken = undefined;
        resetUser.resetTokenExpiration = undefined;
        return resetUser.save();
    })
    .then(result=>{
        res.redirect('/admin/login');
    })
    .catch(err=>{console.log(err);
    });

}