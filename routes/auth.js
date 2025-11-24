const express = require('express');
const { check, body } = require("express-validator");

const router = express.Router();
const authController = require('../controllers/authController');

//variables
const emailErrorMsg = 'Please ! Enter a valid email';
const passwordErrorMsg = 'Error! Your password should contain the atleat 5 characters with alphaneumeric values only';

//my all routes 
router.get('/admin/login',authController.getLogin);

router.get('/admin/signup',authController.getSignUp);
router.post('/admin/signup',
    [
        check('email')
        .isEmail()
        .withMessage(emailErrorMsg)
        .custom((value, {req})=> { 
            if(value === 'test@test.com'){
                throw new Error('This email is forbidden.');
            }
            return true;
        }),
        body('password',passwordErrorMsg)
        .isLength({min:5,max:10})
        .isAlphanumeric(),
        body('confirmPassword').custom((value,{req})=>{
            if(value!== req.body.password){
                throw new Error('Password should be same !');
            }
            return true;
        })
    ], 
authController.postSignUp);


router.post('/admin/login',
    [
        check('email').isEmail().withMessage(emailErrorMsg),
        body('password',passwordErrorMsg).isLength({max:10,min:5}).isAlphanumeric()
    ],
    authController.postLogin);

router.post('/admin/logout',authController.postLogOut);

router.get('/reset',authController.getResetPassword);
router.post('/reset',authController.postResetPassword);

router.get('/reset/:token',authController.getNewPassword);
router.post('/new-password',authController.postNewPassword);

module.exports = router;