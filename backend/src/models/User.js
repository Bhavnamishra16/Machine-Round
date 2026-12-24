import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['Admin', 'User'], required: true, default: 'User' }
}, { timestamps: true });

userSchema.methods.toSafeObject = function () {
  return { id: this._id.toString(), name: this.name, email: this.email, role: this.role };
};

export default mongoose.model('User', userSchema);
