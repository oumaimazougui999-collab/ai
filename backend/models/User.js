import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true,'Please provide a username'],
        unique: true,
        trim: true,
        minlength:[ 3,'Username must be at least 3 characters long'],
    },
    email: {
        type: String,
        required: [true,'Please provide an email address'],
        unique: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, 'Please provide a valid email address']},
    password: {
        type: String,
        required: [true,'Please provide a password'],
        minlength: [6,'Password must be at least 6 characters long'],
    },
    verifyOtp: {type: String,default:''},
    verifyOtpExpireAt: {type: Number, default:0},
    isAccountVerified: {type: Boolean, default:false},
    skipEmailCodeUntil: {type: Number, default:0},
    resetOtp:{type:String ,default:''},
    resetOtpExpiredAt:{type:Number ,default:0},
    profileImage: {
        type: String,
        default:null},
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student',
    },
    status: {
        type: String,
        enum: ['active', 'suspended', 'banned'],
        default: 'active',
    },

    },{timestamps:true});
    userSchema.pre('save', async function () {
        if (!this.isModified('password')) {
            return;
        }

        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    });
    userSchema.methods.matchPassword = async function(enteredPassword){
        return await bcrypt.compare(enteredPassword,this.password);};
const User = mongoose.models.user || mongoose.model('User',userSchema);
export default User;
