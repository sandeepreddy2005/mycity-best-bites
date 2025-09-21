// Simple client-only app storing posts in localStorage
const feedEl = document.getElementById('feed');
const postForm = document.getElementById('postForm');
const clearBtn = document.getElementById('clearBtn');
const photoInput = document.getElementById('photo');

let posts = [];

// Load posts from localStorage
function loadPosts(){
  try {
    const raw = localStorage.getItem('bites_posts');
    posts = raw ? JSON.parse(raw) : [];
  } catch(e){
    posts = [];
  }
}

// Save posts
function savePosts(){
  localStorage.setItem('bites_posts', JSON.stringify(posts));
}

// Render feed (newest first)
function renderFeed(){
  feedEl.innerHTML = '';
  if(posts.length === 0){
    const no = document.createElement('div');
    no.className = 'card small';
    no.textContent = 'No bites yet — be the first to share a hidden gem!';
    feedEl.appendChild(no);
    return;
  }

  const sorted = posts.slice().sort((a,b)=> b.createdAt - a.createdAt);
  sorted.forEach(post=>{
    const card = document.createElement('div');
    card.className = 'post-card';

    const img = document.createElement('img');
    img.className = 'post-photo';
    img.alt = post.title;
    if(post.photo){
      img.src = post.photo;
    } else {
      img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect fill="#f4f2f1" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#cfcac8" font-size="24">No photo</text></svg>`
      );
    }

    const content = document.createElement('div');
    content.className = 'post-content';

    const meta = document.createElement('div');
    meta.className = 'post-meta';
    const time = new Date(post.createdAt).toLocaleString();
    meta.innerHTML = `<strong>${escapeHtml(post.title)}</strong> · <span class="small">${escapeHtml(post.place || 'Unknown place')}</span> · <span class="small">${time}</span>`;

    const tags = document.createElement('div');
    tags.className = 'tags';
    tags.textContent = (post.tags && post.tags.length) ? post.tags.map(t=>'#'+t).join(' ') : '';

    const story = document.createElement('div');
    story.className = 'story';
    story.textContent = post.story || '';

    const actions = document.createElement('div');
    actions.className = 'actions';

    const likeBtn = document.createElement('button');
    likeBtn.className = 'react-btn';
    likeBtn.textContent = `👍 ${post.likes || 0}`;
    likeBtn.onclick = ()=>{
      post.likes = (post.likes||0) + 1;
      savePosts();
      renderFeed();
    };

    const mapBtn = document.createElement('button');
    mapBtn.className = 'react-btn';
    mapBtn.textContent = 'Open in Maps';
    mapBtn.onclick = ()=>{
      const q = encodeURIComponent(`${post.place || post.title}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    };

    actions.appendChild(likeBtn);
    actions.appendChild(mapBtn);

    content.appendChild(meta);
    content.appendChild(tags);
    content.appendChild(story);
    content.appendChild(actions);

    card.appendChild(img);
    card.appendChild(content);

    feedEl.appendChild(card);
  });
}

// Helper to escape HTML in user content
function escapeHtml(str = ''){
  return String(str).replace(/[&<>"]/g, s=>{
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s];
  });
}

// Handle image input -> convert to base64
function readImageAsDataURL(file){
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = ()=> resolve(reader.result);
    reader.onerror = ()=> reject('error');
    reader.readAsDataURL(file);
  });
}

// Form submit
postForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const place = document.getElementById('place').value.trim();
  const tagsRaw = document.getElementById('tags').value.trim();
  const story = document.getElementById('story').value.trim();

  let photoData = null;
  const file = photoInput.files[0];
  if(file){
    try {
      photoData = await readImageAsDataURL(file);
    } catch(err){
      console.warn('photo read failed', err);
    }
  }

  const tags = tagsRaw ? tagsRaw.split(',').map(t=>t.trim()).filter(Boolean) : [];

  const post = {
    id: Date.now() + Math.random().toString(36).slice(2,8),
    title, place, tags, story, photo: photoData,
    likes: 0,
    createdAt: Date.now()
  };

  posts.push(post);
  savePosts();
  renderFeed();
  postForm.reset();
});

// Clear posts (dangerous!)
clearBtn.addEventListener('click', ()=>{
  if(confirm('Clear ALL posts stored in this browser? This cannot be undone.')){
    posts = [];
    savePosts();
    renderFeed();
  }
});

// initial load
loadPosts();
renderFeed();
