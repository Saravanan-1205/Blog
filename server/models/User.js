import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  username: { type: String, required: true, trim: true, lowercase: true, unique: true, match: /^[a-z0-9_]{3,30}$/ },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  password: { type: String, required: true, minlength: 8, select: false },
  avatar: { type: String, default: '' }, bio: { type: String, default: '', maxlength: 300 },
  location: { type: String, default: '', maxlength: 80 }, website: { type: String, default: '' },
  socialLinks: { twitter: String, github: String, linkedin: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Blog' }],
  refreshToken: { type: String, select: false }, isBanned: { type: Boolean, default: false }
}, { timestamps: true, toJSON: { virtuals: true } });
userSchema.virtual('blogCount', { ref: 'Blog', localField: '_id', foreignField: 'author', count: true });
userSchema.pre('save', async function(next) { if (!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password, 12); next(); });
userSchema.methods.verifyPassword = function(candidate) { return bcrypt.compare(candidate, this.password); };
export default mongoose.model('User', userSchema);
