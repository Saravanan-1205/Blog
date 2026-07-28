import mongoose from 'mongoose';
import slugify from 'slugify';

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, unique: true, index: true }, subtitle: { type: String, trim: true, maxlength: 300, default: '' },
  content: { type: String, required: true }, coverImage: { type: String, default: '' },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  tags: [{ type: String, trim: true, lowercase: true }], likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views: { type: Number, default: 0 }, comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  readingTime: { type: Number, default: 1 }, seoDescription: { type: String, maxlength: 160, default: '' }, publishedAt: Date
}, { timestamps: true, toJSON: { virtuals: true } });
blogSchema.virtual('likeCount').get(function() { return this.likes.length; });
blogSchema.virtual('commentCount').get(function() { return this.comments.length; });
blogSchema.pre('validate', function(next) { if (this.isModified('title')) this.slug = `${slugify(this.title, { lower: true, strict: true })}-${this._id.toString().slice(-6)}`; if (this.isModified('content')) this.readingTime = Math.max(1, Math.ceil(this.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length / 225)); if (this.status === 'published' && !this.publishedAt) this.publishedAt = new Date(); next(); });
export default mongoose.model('Blog', blogSchema);
