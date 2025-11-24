const express = require("express");
const routers = express.Router();

//import the controller
const PageNotFound = require('../controllers/errorController');

routers.use(PageNotFound.PageNotFound);

module.exports = routers;