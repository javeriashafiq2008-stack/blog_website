const { UUIDV1, DataTypes, UUID } = require('sequelize')
const sequelize = require("../config/db_config.cjs")




const Blog = sequelize.define("Blog", {

    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: UUIDV1
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    excerpt: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    coverImage: {
        type: DataTypes.STRING,
        allowNull: true
    },
    category: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "General"
    },
    tags: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: []
    },
    status: {
        type: DataTypes.ENUM("published", "draft", "scheduled"),
        defaultValue: "published",
        allowNull: false
    },
    featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    views: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    likes: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    publishedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    scheduledAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    userid: {
        type: UUID,
        allowNull: false
    }

})

module.exports = Blog