
export const protect = (req, res, next) => {
    const userId = req.session.userId;

    console.log("session", req.session.userId)

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized User!" })
    }

    next()
}