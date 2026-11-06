const authorization = (allowedRole) => {
    return (req, res, next) => {
        try {
            const rawRole = req.user?.role;
            const userRole = !rawRole || rawRole === "user" ? "reader" : rawRole;
            const normalizedAllowed = allowedRole.map((r) => (r === "user" ? "reader" : r));

            if (!req.user || !normalizedAllowed.includes(userRole)) {
                return res.status(403).json({
                    message: "Unauthorized Role Request",
                });
            }

            next();
        } catch (error) {
            console.log("Error From Authorization Middleware");
            return res.status(500).json({
                message: "Internal Server Issue",
            });
        }
    };
};

module.exports=authorization;