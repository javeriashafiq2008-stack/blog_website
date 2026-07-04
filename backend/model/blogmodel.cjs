const { UUIDV1, DataTypes, UUID } = require('sequelize')
const sequelize = require("../config/db_config.cjs")




const Blog = sequelize.define("Blog",{

    id:{
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: UUIDV1
    },
    title:{
        type: DataTypes.STRING,
        allowNull:false
    },
    content:{
        type: DataTypes.TEXT,
        allowNull:false
    },

    coverImage:{
        type:DataTypes.STRING,
        allowNull:true    
    },

    userid:{
        type:UUID,
        allowNull:false
    }

})

module.exports = Blog