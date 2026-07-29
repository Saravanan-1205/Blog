const $ = selector => document.querySelector(selector);
const toast = message => { const node = $('#toast'); node.textContent = message; node.classList.add('show'); setTimeout(() => node.classList.remove('show'), 2400); };
const safe = value => String(value || '').replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
let user; let categories = [];

async function loadDashboard() {
  user = await BlogSphere.restoreSession();
  if (!user) return location.href = 'login.html';
  $('#welcome').textContent = `Hello, ${user.name.split(' ')[0]}.`;
  $('#profile-name').textContent = user.name; $('#profile-handle').textContent = `@${user.username}`; $('#profile-initial').textContent = user.name[0];
  categories = (await BlogSphere.request('/categories')).categories;
  await Promise.all([loadMyStories(), loadPublishedStories()]);
}
function postCard(blog, own = false) {
  const excerpt = blog.subtitle || blog.content.replace(/<[^>]*>/g, ' ').slice(0, 130);
  return `<article class="dash-post"><div class="meta"><span class="category">${safe(blog.status || 'published').toUpperCase()}</span><span>·</span><span>${blog.readingTime || 1} min read</span></div><h3>${safe(blog.title)}</h3><p>${safe(excerpt)}</p><div class="post-actions"><span>♥ ${blog.likes?.length || 0} · ◉ ${blog.views || 0}</span>${own ? `<button data-edit="${blog._id}">Edit</button><button data-delete="${blog._id}">Delete</button>` : `<button data-like="${blog._id}">Like</button><button data-comment="${blog._id}">Comment</button>`}</div></article>`;
}
async function loadMyStories() {
  const { blogs } = await BlogSphere.request('/blogs/mine');
  $('#my-posts').innerHTML = blogs.length ? blogs.map(blog => postCard(blog, true)).join('') : '<div class="empty-state"><h3>Your first story starts here.</h3><p>Choose a thought worth exploring, then make it yours.</p></div>';
  bindPostActions();
}
async function loadPublishedStories() {
  const { blogs } = await BlogSphere.request('/blogs?limit=30');
  $('#published-posts').innerHTML = blogs.length ? blogs.map(blog => postCard(blog)).join('') : '<div class="empty-state"><h3>No published stories yet.</h3><p>Be the first person to share one.</p></div>';
  bindPostActions();
}
function bindPostActions() {
  document.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => editStory(button.dataset.edit));
  document.querySelectorAll('[data-delete]').forEach(button => button.onclick = async () => { if (!confirm('Delete this story permanently?')) return; try { await BlogSphere.request(`/blogs/${button.dataset.delete}`, { method: 'DELETE' }); toast('Story deleted.'); await Promise.all([loadMyStories(), loadPublishedStories()]); } catch (error) { toast(error.message); } });
  document.querySelectorAll('[data-like]').forEach(button => button.onclick = async () => { try { await BlogSphere.request(`/blogs/${button.dataset.like}/like`, { method: 'POST' }); loadPublishedStories(); } catch (error) { toast(error.message); } });
  document.querySelectorAll('[data-comment]').forEach(button => button.onclick = () => openCommentEditor(button.dataset.comment));
}
function openStoryEditor(blog = {}) {
  const options = categories.map(category => `<option value="${category._id}" ${blog.category?._id === category._id ? 'selected' : ''}>${safe(category.name)}</option>`).join('');
  $('#editor-content').innerHTML = `<h2>${blog._id ? 'Edit story' : 'Write a story'}</h2><form id="story-form"><input name="title" required minlength="5" placeholder="Title" value="${safe(blog.title)}"><input name="subtitle" placeholder="A short subtitle" value="${safe(blog.subtitle)}"><select name="category"><option value="">Choose a topic</option>${options}</select><input name="tags" placeholder="Tags, separated by commas" value="${safe((blog.tags || []).join(', '))}"><textarea name="content" required minlength="30" placeholder="Tell your story…">${safe(blog.content)}</textarea><p class="form-error"></p><div class="editor-buttons"><button type="submit" data-status="draft">Save draft</button><button type="submit" class="auth-submit" data-status="published">Publish story</button></div></form>`;
  $('#editor-modal').classList.add('show');
  $('#story-form').addEventListener('submit', async event => {
    event.preventDefault();
    const status = event.submitter?.dataset.status;
    if (!status) return;
    const form = event.currentTarget; const data = Object.fromEntries(new FormData(form)); const error = form.querySelector('.form-error');
    data.status = status; data.tags = data.tags.split(',').map(tag => tag.trim()).filter(Boolean);
    if (data.content.trim().length < 30) { error.textContent = 'Your story needs at least 30 characters.'; return; }
    const buttons = form.querySelectorAll('button'); buttons.forEach(button => button.disabled = true);
    try {
      await BlogSphere.request(blog._id ? `/blogs/${blog._id}` : '/blogs', { method: blog._id ? 'PUT' : 'POST', body: JSON.stringify(data) });
      $('#editor-modal').classList.remove('show');
      if (status === 'published') localStorage.setItem('blogsphere_blogs_updated', String(Date.now()));
      toast(status === 'draft' ? 'Draft saved.' : 'Story published.'); await Promise.all([loadMyStories(), loadPublishedStories()]);
    } catch (requestError) { error.textContent = requestError.message; buttons.forEach(button => button.disabled = false); }
  });
}
async function editStory(id) { const { blogs } = await BlogSphere.request('/blogs/mine'); openStoryEditor(blogs.find(blog => blog._id === id)); }
function openCommentEditor(blogId) {
  $('#editor-content').innerHTML = '<h2>Join the discussion</h2><form id="comment-form"><textarea name="content" required maxlength="2000" placeholder="Add a thoughtful comment…"></textarea><p class="form-error"></p><button class="auth-submit">Post comment</button></form>';
  $('#editor-modal').classList.add('show');
  $('#comment-form').onsubmit = async event => { event.preventDefault(); try { await BlogSphere.request('/comments', { method: 'POST', body: JSON.stringify({ blogId, content: new FormData(event.currentTarget).get('content') }) }); $('#editor-modal').classList.remove('show'); toast('Comment posted.'); } catch (error) { event.currentTarget.querySelector('.form-error').textContent = error.message; } };
}
document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => { document.querySelector('[data-tab].active').classList.remove('active'); document.querySelector('.dash-panel.active').classList.remove('active'); button.classList.add('active'); $(`#${button.dataset.tab}`).classList.add('active'); });
['#new-story', '#new-story-2'].forEach(id => $(id).onclick = () => openStoryEditor());
$('#editor-close').onclick = () => $('#editor-modal').classList.remove('show'); $('#editor-modal').onclick = event => { if (event.target.id === 'editor-modal') event.currentTarget.classList.remove('show'); };
$('#logout').onclick = async () => { try { await BlogSphere.request('/auth/logout', { method: 'POST' }); } finally { BlogSphere.setToken(null); location.href = 'login.html'; } };
document.addEventListener('click', event => { const card = event.target.closest('.dash-post'); if (!card || event.target.closest('button')) return; const control = card.querySelector('[data-like], [data-comment]'); const id = control?.dataset.like || control?.dataset.comment; if (id) location.href = `blog.html?id=${id}`; });
loadDashboard().then(() => document.querySelector('[data-tab="discover"]').click()).catch(error => { console.error(error); toast(error.message); });
