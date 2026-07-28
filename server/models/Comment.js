import mongoose from 'mongoose';
const commentSchema = new mongoose.Schema({ blog: { type: mongoose.Schema.Types.ObjectId, ref: 'Blog', required: true, index: true }, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null }, content: { type: String, required: true, trim: true, maxlength: 2000 }, likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], isReported: { type: Boolean, default: false } }, { timestamps: true });
export default mongoose.model('Comment', commentSchema);
