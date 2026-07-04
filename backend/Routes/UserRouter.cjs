const express = require('express');
const { getUser, addUser, updateData, deleteuser, register, login, getAllUsers, updateProfile, uploadProfileImage } = require('../Controllers/userController.cjs');
const authentication = require("../middleware/authenticationmiddleware.cjs");
const authorization = require('../middleware/authorizationmiddleware.cjs');
const { uploadSingle } = require('../middleware/uploadMiddleware.cjs');

const appRouter = express.Router();

appRouter.put("/uploads", authentication, uploadSingle("image"), uploadProfileImage);

appRouter.put("/profile", authentication, updateProfile);

appRouter.get("/", authentication, authorization(["admin"]), getAllUsers)
appRouter.post('/register', register);
appRouter.post('/login', login);
appRouter.get('/:id', authentication, getUser);
appRouter.post('/', addUser);
appRouter.put('/:id', authentication, updateData);
appRouter.delete('/:id', authentication, deleteuser);

module.exports = appRouter;