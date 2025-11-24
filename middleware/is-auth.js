//using middlewares to protects the routes before login 

module.exports = (req,res,next) =>{
    if(!req.session.isLoggedIn){
        return res.redirect('/admin/login');
    }
    next();
}