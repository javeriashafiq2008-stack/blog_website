const User=require("../model/usermodel.cjs");
const Blog=require("../model/blogmodel.cjs");


User.hasMany(Blog,{foreignKey:"userid"});
Blog.belongsTo(User,{foreignKey:"userid"});

module.exports= {User, Blog}