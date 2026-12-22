export const serverError = (res, error) => {
    console.error("Error:", error);

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};