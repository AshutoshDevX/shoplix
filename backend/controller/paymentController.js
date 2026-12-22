import Razorpay from "razorpay"
import crypto from "crypto"


export const createOrder = async(req,res)=>{
    try{
        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAYZORPAY_KEY_SECRET
        })

        const options = {
            amount: req.body.amount * 100, 
            currency: "INR",
            receipt: crypto.randomBytes(10).toString("hex"),
        }

        const order = await instance.orders.create(options);
        res.json(order)
    }catch(err){
        console.error("Error: ",err)
        res.status(500).json({
            message: "Internal server Error"
        })
    }
}

export const verifyPayment = (req,res)=>{
    try{
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const generated_signature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");

        if(generated_signature === razorpay_signature){
            res.json({success:true,message:"Payment verified successfully"})
        }else{
            res.status(400).json({success:false,message:"Payment verification failed"})
        }
    }catch(err){
        return serverError(res,err);
    }
}