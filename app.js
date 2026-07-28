lucide.createIcons();
const EXPLORE_API = 'http://localhost:5000/api';
const modal = document.querySelector('#modal'); const toast = document.querySelector('#toast');
const safe = value => String(value || '').replace(/[&<>"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[char]));
const showToast = message => { toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2600); };
const date = value => value ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value)) : '';
const author = blog => blog.author?.name || 'BlogSphere writer';
const avatar = blog => blog.author?.avatar || `https://ui-avatars.com/api/?background=d8ef4e&color=14251e&name=${encodeURIComponent(author(blog))}`;
const excerpt = blog => (blog.subtitle || blog.content.replace(/<[^>]*>/g, ' ').trim()).slice(0, 145);

function featuredCard(blog) {
  const image = blog.coverImage ? `<img src="${safe(blog.coverImage)}" alt="" class="dynamic-cover">` : `<div class="dynamic-placeholder">${safe(blog.category?.name || 'BlogSphere')}</div>`;
  return `<article class="featured-card"><div class="article-image">${image}</div><div class="article-content"><div class="meta"><span class="category">${safe(blog.category?.name || 'STORY').toUpperCase()}</span><span>·</span><span>${blog.readingTime || 1} min read</span></div><h3>${safe(blog.title)}</h3><p>${safe(excerpt(blog))}</p><div class="author-row"><img src="${safe(avatar(blog))}" alt="${safe(author(blog))}"><span>${safe(author(blog))} <small>${date(blog.publishedAt)}</small></span><button class="bookmark" data-bookmark="${blog._id}" aria-label="Bookmark story"><i data-lucide="bookmark"></i></button></div></div></article>`;
}
function storyRow(blog, index) {
  return `<article class="story-row" data-title="${safe(blog.title)}" data-category="${safe(blog.category?.name || '')}"><div class="story-number">${String(index + 1).padStart(2, '0')}</div><div class="story-copy"><div class="meta"><span class="category">${safe(blog.category?.name || 'STORY').toUpperCase()}</span><span>·</span><span>${blog.readingTime || 1} min read</span></div><h3>${safe(blog.title)}</h3><p>${safe(excerpt(blog))}</p><div class="story-author"><img src="${safe(avatar(blog))}" alt="${safe(author(blog))}">${safe(author(blog))}<span>· ${date(blog.publishedAt)}</span></div></div><div class="story-thumb dynamic-thumb">${blog.coverImage ? `<img src="${safe(blog.coverImage)}" alt="">` : ''}</div><button class="bookmark" data-bookmark="${blog._id}" aria-label="Bookmark story"><i data-lucide="bookmark"></i></button></article>`;
}
async function loadExplore() {
  const [latestResponse, trendingResponse] = await Promise.all([fetch(`${EXPLORE_API}/blogs?limit=100`), fetch(`${EXPLORE_API}/blogs/trending`)]);
  if (!latestResponse.ok || !trendingResponse.ok) throw new Error('Unable to load published stories.');
  const latest = (await latestResponse.json()).blogs; const trending = (await trendingResponse.json()).blogs;
  document.querySelector('#trending-blogs').innerHTML = trending.length ? trending.slice(0, 2).map(featuredCard).join('') : '<div class="empty-state"><h3>No trending stories yet.</h3><p>Published writing will appear here.</p></div>';
  document.querySelector('#story-list').innerHTML = latest.length ? latest.map(storyRow).join('') : '<div class="empty-state"><h3>No published stories yet.</h3><p>Be the first to share an idea.</p></div>';
  lucide.createIcons(); bindBookmarks();
}
function bindBookmarks() { document.querySelectorAll('[data-bookmark]').forEach(button => button.onclick = async () => { if (!window.BlogSphere?.getToken()) return location.href = 'login.html'; try { const result = await BlogSphere.request(`/blogs/${button.dataset.bookmark}/bookmark`, { method: 'POST' }); button.classList.toggle('active', result.bookmarked); showToast(result.bookmarked ? 'Story saved to your bookmarks.' : 'Removed from your bookmarks.'); } catch (error) { showToast(error.message); } }); }
document.querySelector('.modal-close').addEventListener('click', () => modal.classList.remove('show'));
modal.addEventListener('click', event => { if (event.target === modal) modal.classList.remove('show'); });
document.querySelector('.theme-toggle').addEventListener('click', () => { document.body.classList.toggle('dark'); document.querySelector('.theme-toggle').innerHTML = document.body.classList.contains('dark') ? '<i data-lucide="moon"></i>' : '<i data-lucide="sun"></i>'; lucide.createIcons(); });
document.querySelectorAll('.writer-grid button').forEach(button => button.addEventListener('click', () => { const following = button.textContent.trim().startsWith('Following'); button.innerHTML = following ? 'Follow <i data-lucide="plus"></i>' : 'Following <i data-lucide="check"></i>'; lucide.createIcons(); showToast(following ? 'Unfollowed writer.' : 'Writer added to your reading list.'); }));
document.querySelector('#newsletter-form').addEventListener('submit', event => { event.preventDefault(); event.target.reset(); showToast('You’re on the Sunday Letter list!'); });
document.querySelector('#hero-search').addEventListener('submit', async event => { event.preventDefault(); const query = document.querySelector('#search-input').value.trim(); try { const response = await fetch(`${EXPLORE_API}/blogs?limit=100&search=${encodeURIComponent(query)}`); const { blogs } = await response.json(); document.querySelector('#story-list').innerHTML = blogs.length ? blogs.map(storyRow).join('') : '<div class="empty-state"><h3>No matching stories.</h3><p>Try another search term.</p></div>'; lucide.createIcons(); bindBookmarks(); document.querySelector('#latest').scrollIntoView({ behavior: 'smooth' }); showToast(`${blogs.length} ${blogs.length === 1 ? 'story' : 'stories'} found.`); } catch { showToast('Search is unavailable. Please try again.'); } });
window.addEventListener('storage', event => { if (event.key === 'blogsphere_blogs_updated') loadExplore().catch(() => {}); });
loadExplore().catch(error => { console.error(error); document.querySelector('#trending-blogs').innerHTML = `<div class="empty-state"><h3>Stories are unavailable.</h3><p>${safe(error.message)}</p></div>`; document.querySelector('#story-list').innerHTML = ''; });
