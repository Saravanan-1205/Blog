import Category from '../models/Category.js';

const defaults = [
  ['Technology', 'The tools and ideas shaping tomorrow.'], ['AI', 'Artificial intelligence, thoughtfully explored.'],
  ['Programming', 'Practice, patterns, and people who build.'], ['Education', 'Learning for life and work.'],
  ['Business', 'Better ways to build sustainable work.'], ['Lifestyle', 'Small choices, richer days.'],
  ['Travel', 'Places, people, and perspective.'], ['Health', 'Wellbeing in the real world.'],
  ['Sports', 'Stories from the field.'], ['Science', 'Curiosity, evidence, discovery.']
];

export async function ensureDefaultCategories() {
  await Promise.all(defaults.map(([name, description]) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return Category.updateOne({ name }, { $set: { name, description, slug } }, { upsert: true });
  }));
}
