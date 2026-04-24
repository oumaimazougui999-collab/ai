import User from "../models/User.js"
export const getUserData = async(req,res)=>{
    try{
        const userId = req.user.id;
        const user = await User.findById(userId);
        if(!user){
            return res.json({ success: false, message:'User not found'});
        }
        res.json({
            success: true,
            userData: {
                username:user.username,
                isAccountVerified:user.isAccountVerified
            }
        })

    }catch (error){
        res.json({ success: false, message:error.message});
    }
}
