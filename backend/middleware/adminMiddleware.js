

export const admin = (req,res,next)=>{
    if(!req.session.userId  || req.session.role != 'admin'){
        return res.status(403).json({message: 'Access denied, admin only'});
    }
    next()
};

