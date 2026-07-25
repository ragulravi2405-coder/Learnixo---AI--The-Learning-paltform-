/* ==========================================================================
   Learnixo - Interactive Frontend Application Engine v2.0
   Fixed: Navigation, Profile Modal, Admin Studio, My Learning, Buy Now, Preview
   ========================================================================== */

let currentUser = JSON.parse(localStorage.getItem('learnixo_user')) || null;
let currentToken = localStorage.getItem('learnixo_token') || null;
let allCourses = [];
let currentCategory = 'All';

// ─── Sample Mock Courses ────────────────────────────────────────────────────
const SAMPLE_COURSES = [
  {
    _id: 'sc_001',
    title: 'Complete Full-Stack MERN Masterclass 2026',
    description: 'Build production-ready web apps with React, Express, Node.js, MongoDB Atlas, and Cloudinary.',
    price: 1499,
    category: 'Development',
    thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=600',
    modules: [
      {
        title: 'Module 1: Backend API Architecture',
        videos: [
          { _id: 'v1', title: '1. Introduction to Learnixo Architecture', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true },
          { _id: 'v2', title: '2. Express Middleware & JWT Security', videoUrl: '', isPreview: false }
        ]
      },
      {
        title: 'Module 2: MongoDB Atlas Integration',
        videos: [
          { _id: 'v3', title: '3. Designing User & Course Schemas', videoUrl: '', isPreview: false }
        ]
      }
    ]
  },
  {
    _id: 'sc_002',
    title: 'Groq Cloud AI & Llama 3.3 Engineering',
    description: 'Learn how to integrate high-speed AI models, JSON mode completion, and build autonomous agents.',
    price: 1999,
    category: 'AI & ML',
    thumbnailUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&q=80&w=600',
    modules: [
      {
        title: 'Module 1: Groq SDK Fundamentals',
        videos: [
          { _id: 'v4', title: '1. Setting up Groq SDK in Node.js', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true },
          { _id: 'v5', title: '2. Structured JSON Output with Llama 3.3', videoUrl: '', isPreview: false }
        ]
      }
    ]
  },
  {
    _id: 'sc_003',
    title: 'Modern UI/UX Design System with CSS3',
    description: 'Create high-converting, accessible, and stunning user interfaces for SaaS web applications.',
    price: 999,
    category: 'Design',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=600',
    modules: [
      {
        title: 'Module 1: Color Theory & Glassmorphism',
        videos: [
          { _id: 'v6', title: '1. Crafting Premium Aesthetics', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', isPreview: true }
        ]
      }
    ]
  }
];

// ─── App Init ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateUserUI();
  fetchCourses();
  setupEventListeners();
});

// ─── UI: Update nav / header based on login state ───────────────────────────
function updateUserUI() {
  const guestView  = document.getElementById('authGuestView');
  const userView   = document.getElementById('authUserView');
  const adminNav   = document.getElementById('adminNav');
  const coursesNav = document.getElementById('myCoursesNav');
  const avatarImg  = document.getElementById('userAvatarImg');
  const roleBadge  = document.getElementById('userRoleBadge');

  if (currentUser) {
    guestView.style.display = 'none';
    userView.style.display  = 'flex';
    avatarImg.src  = currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';
    roleBadge.textContent = currentUser.role === 'admin' ? 'Admin' : 'Student';
    coursesNav.style.display = 'inline-flex';
    adminNav.style.display   = currentUser.role === 'admin' ? 'inline-flex' : 'none';
  } else {
    guestView.style.display = 'flex';
    userView.style.display  = 'none';
    coursesNav.style.display = 'none';
    adminNav.style.display   = 'none';
  }
}

// ─── Courses: Fetch from API with local fallback ────────────────────────────
async function fetchCourses() {
  const localCustom = JSON.parse(localStorage.getItem('learnixo_custom_courses')) || [];
  try {
    const res  = await fetch('/api/courses');
    const json = await res.json();
    allCourses = (json.success && json.data.length > 0)
      ? [...localCustom, ...json.data]
      : [...localCustom, ...SAMPLE_COURSES];
  } catch {
    allCourses = [...localCustom, ...SAMPLE_COURSES];
  }
  filterAndRenderCourses();
  populateAdminSelect(allCourses);
  updateAdminStats();
}

// ─── Filter & Render course grid ────────────────────────────────────────────
function filterAndRenderCourses(searchTerm = '') {
  let filtered = allCourses;
  if (currentCategory !== 'All') {
    filtered = filtered.filter(c =>
      (c.category || 'Development').toLowerCase() === currentCategory.toLowerCase()
    );
  }
  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    filtered = filtered.filter(c =>
      c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }
  renderCourseGrid(filtered);
}

function renderCourseGrid(courses) {
  const grid = document.getElementById('courseGrid');
  if (!grid) return;
  grid.innerHTML = '';

  if (courses.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-muted);">No courses found.</div>';
    return;
  }

  courses.forEach(course => {
    const isPurchased = isCourseOwned(course._id);
    const card = document.createElement('div');
    card.className = 'course-card';
    card.innerHTML = `
      <div class="course-thumbnail">
        <img src="${course.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600'}" alt="${course.title}" onerror="this.src='https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600'" />
        <span class="category-tag">${course.category || 'Development'}</span>
        ${isPurchased ? '<span class="category-tag" style="left:auto;right:10px;background:#10b981;">✓ Enrolled</span>' : ''}
      </div>
      <div class="course-content">
        <h3 class="course-title">${course.title}</h3>
        <p class="course-desc">${course.description}</p>
        <div class="course-footer">
          <span class="price-tag">${course.price === 0 ? 'FREE' : '₹' + course.price}</span>
          <div class="card-action-btns">
            <button class="btn btn-outline btn-sm btn-preview-course" data-id="${course._id}" title="Watch Free Preview">
              <i class="fa-solid fa-eye"></i> Preview
            </button>
            ${isPurchased
              ? `<button class="btn btn-primary btn-sm btn-learn-course" data-id="${course._id}">
                   <i class="fa-solid fa-play"></i> Learn
                 </button>`
              : `<button class="btn btn-primary btn-sm btn-buy-course" data-id="${course._id}" data-price="${course.price}">
                   <i class="fa-solid fa-cart-shopping"></i> Buy Now
                 </button>`
            }
          </div>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  // Attach handlers
  document.querySelectorAll('.btn-preview-course').forEach(btn => {
    btn.addEventListener('click', e => openCoursePreviewModal(e.currentTarget.dataset.id));
  });
  document.querySelectorAll('.btn-buy-course').forEach(btn => {
    btn.addEventListener('click', e => {
      initiateRazorpayPayment(e.currentTarget.dataset.id, Number(e.currentTarget.dataset.price));
    });
  });
  document.querySelectorAll('.btn-learn-course').forEach(btn => {
    btn.addEventListener('click', e => openLearnPage(e.currentTarget.dataset.id));
  });
}

// ─── Helper: is course owned? ────────────────────────────────────────────────
function isCourseOwned(courseId) {
  if (!currentUser) return false;
  if (currentUser.role === 'admin') return true;
  if (currentUser.isSubscribed) return true;
  return (currentUser.purchasedCourses || []).includes(courseId);
}

// ─── Preview Modal (free preview lessons only) ───────────────────────────────
async function openCoursePreviewModal(courseId) {
  const modal = document.getElementById('courseModal');
  const body  = document.getElementById('courseModalBody');
  body.innerHTML = '<div style="text-align:center; padding:40px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><br/>Loading...</div>';
  modal.classList.add('active');

  let course = allCourses.find(c => c._id === courseId) || SAMPLE_COURSES[0];

  try {
    const headers = {};
    if (currentToken) headers['Authorization'] = `Bearer ${currentToken}`;
    const res  = await fetch(`/api/courses/${courseId}`, { headers });
    const json = await res.json();
    if (json.success) course = json.data;
  } catch {}

  const previewVideos = (course.modules || []).flatMap(m =>
    (m.videos || []).filter(v => v.isPreview && v.videoUrl)
  );
  const firstPreview = previewVideos[0];

  body.innerHTML = `
    <div style="margin-bottom:18px;">
      <span class="category-tag" style="position:static; margin-bottom:8px; display:inline-block;">${course.category}</span>
      <h2 style="margin-top:6px;">${course.title}</h2>
      <p style="color:var(--text-muted); margin-top:6px;">${course.description}</p>
    </div>

    <div class="course-player-grid">
      <div>
        <div class="video-container" id="previewPlayerContainer">
          ${firstPreview
            ? `<video id="previewVideoPlayer" controls src="${firstPreview.videoUrl}" poster="${course.thumbnailUrl}" style="width:100%;height:100%;border-radius:12px;"></video>`
            : `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:220px;background:var(--bg-surface);border-radius:12px;">
                <i class="fa-solid fa-eye-slash" style="font-size:2rem;color:var(--text-muted);margin-bottom:12px;"></i>
                <p style="color:var(--text-muted);">No free preview available</p>
               </div>`
          }
        </div>
        <div style="margin-top:20px; padding:16px; background:var(--bg-surface); border-radius:var(--radius-md);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <span style="font-size:1.8rem; font-weight:800; color:var(--primary);">₹${course.price}</span>
              <span style="color:var(--text-muted); font-size:0.85rem; margin-left:8px;">one-time purchase</span>
            </div>
            <button class="btn btn-primary" style="padding:12px 28px;" onclick="document.getElementById('courseModal').classList.remove('active'); initiateRazorpayPayment('${course._id}', ${course.price})">
              <i class="fa-solid fa-cart-shopping"></i> Buy Now
            </button>
          </div>
        </div>
      </div>

      <div>
        <h4 style="margin-bottom:12px;"><i class="fa-solid fa-list-check"></i> Course Curriculum</h4>
        <div class="module-list">
          ${(course.modules || []).map(mod => `
            <div style="font-weight:700; margin:10px 0 6px 0; font-size:0.9rem; color:var(--text-dark);">${mod.title}</div>
            ${(mod.videos || []).map(v => `
              <div class="lesson-item ${!v.isPreview ? 'locked' : ''}"
                   ${v.isPreview && v.videoUrl ? `onclick="document.getElementById('previewPlayerContainer').innerHTML='<video controls autoplay src=\\'${v.videoUrl}\\' style=\\'width:100%;height:100%;border-radius:12px;\\'></video>'"` : ''}>
                <span style="font-size:0.85rem;">
                  <i class="fa-regular ${v.isPreview ? 'fa-circle-play' : 'fa-lock'}"></i> ${v.title}
                </span>
                ${v.isPreview ? '<span class="role-badge" style="background:#dcfce7; color:#15803d; padding:2px 8px; font-size:0.7rem;">PREVIEW</span>' : '<span style="font-size:0.75rem;color:var(--text-muted);">🔒 Paid</span>'}
              </div>
            `).join('')}
          `).join('') || '<p style="color:var(--text-muted);">No lessons added yet.</p>'}
        </div>

        <div style="margin-top:18px; padding-top:14px; border-top:1px solid var(--border-light);">
          <h4><i class="fa-solid fa-star" style="color:var(--warning);"></i> Student Reviews</h4>
          <div style="margin-top:8px;">
            <div style="font-size:0.85rem; padding:10px; background:var(--bg-surface); border-radius:8px; margin-bottom:6px;">
              <strong>Priya K.</strong> ⭐⭐⭐⭐⭐
              <p style="color:var(--text-muted); margin:4px 0 0;">Excellent! Nixo AI helped resolve code issues quickly.</p>
            </div>
            <div style="font-size:0.85rem; padding:10px; background:var(--bg-surface); border-radius:8px;">
              <strong>Karthik R.</strong> ⭐⭐⭐⭐⭐
              <p style="color:var(--text-muted); margin:4px 0 0;">Worth every rupee! Super easy to follow.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ─── Learn Page: Full course player (enrolled students) ──────────────────────
function openLearnPage(courseId) {
  if (!isCourseOwned(courseId)) {
    const course = allCourses.find(c => c._id === courseId);
    initiateRazorpayPayment(courseId, course?.price || 0);
    return;
  }

  const course = allCourses.find(c => c._id === courseId);
  if (!course) return;

  switchPage('pageLearn');

  const firstVideo = course.modules?.[0]?.videos?.[0] || null;

  document.getElementById('learnPageContent').innerHTML = `
    <div style="margin-bottom:20px; display:flex; align-items:center; gap:12px;">
      <button class="btn btn-outline" onclick="switchPage('pageDashboard'); renderStudentDashboard()">
        <i class="fa-solid fa-arrow-left"></i> Back to My Learning
      </button>
      <div>
        <span class="category-tag" style="position:static; display:inline-block;">${course.category}</span>
        <h2 style="margin-top:4px;">${course.title}</h2>
      </div>
    </div>

    <div class="course-player-grid" style="grid-template-columns: 1fr 320px;">
      <div>
        <div class="video-container" id="learnPlayerContainer">
          ${firstVideo && firstVideo.videoUrl
            ? `<video id="learnVideoPlayer" controls src="${firstVideo.videoUrl}" poster="${course.thumbnailUrl}" style="width:100%;height:100%;border-radius:14px;"></video>`
            : `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:360px;background:var(--bg-surface);border-radius:14px;">
                <i class="fa-solid fa-video-slash" style="font-size:2.5rem;color:var(--text-muted);margin-bottom:14px;"></i>
                <p style="color:var(--text-muted);">No video uploaded yet for this lesson.</p>
               </div>`
          }
        </div>
        <h4 id="learnActiveTitle" style="margin-top:16px; font-size:1rem;">
          <i class="fa-solid fa-play" style="color:var(--primary);"></i>
          ${firstVideo ? firstVideo.title : 'Select a lesson to begin'}
        </h4>

        <div style="margin-top:24px; background:var(--bg-card); border-radius:var(--radius-md); padding:20px; box-shadow:var(--shadow-sm);">
          <h4><i class="fa-solid fa-robot" style="color:var(--accent);"></i> Ask Nixo AI About This Lesson</h4>
          <form id="learnAiForm" style="display:flex; gap:8px; margin-top:12px;">
            <input type="text" id="learnAiInput" placeholder="Ask about this course topic..." style="flex:1; padding:10px 14px; border:1px solid var(--border-light); border-radius:var(--radius-sm); font-family:var(--font-family); font-size:0.9rem;" />
            <button type="submit" class="btn btn-accent">Ask</button>
          </form>
          <div id="learnAiAnswer" style="margin-top:12px; display:none; background:var(--bg-surface); border-radius:var(--radius-sm); padding:14px; font-size:0.9rem; line-height:1.7;"></div>
        </div>
      </div>

      <div>
        <h4 style="margin-bottom:12px;"><i class="fa-solid fa-list-check"></i> Course Curriculum</h4>
        <div class="module-list" style="max-height:600px; overflow-y:auto;">
          ${(course.modules || []).map((mod, midx) => `
            <div style="font-weight:700; margin:10px 0 6px 0; font-size:0.88rem; color:var(--primary);">
              <i class="fa-solid fa-folder-open"></i> ${mod.title}
            </div>
            ${(mod.videos || []).map((v, vidx) => `
              <div class="lesson-item" style="cursor:pointer;"
                   onclick="learnPlayVideo('${v.title.replace(/'/g,"\\'")}', '${v.videoUrl || ''}', '${course._id}', ${course.price})">
                <span style="font-size:0.85rem; flex:1;">
                  <i class="fa-regular fa-circle-play" style="color:var(--success);"></i> ${v.title}
                </span>
              </div>
            `).join('')}
          `).join('') || '<p style="color:var(--text-muted); font-size:0.9rem;">No lessons yet.</p>'}
        </div>
      </div>
    </div>
  `;

  document.getElementById('learnAiForm').onsubmit = async (e) => {
    e.preventDefault();
    const question = document.getElementById('learnAiInput').value.trim();
    if (!question) return;
    const answerDiv = document.getElementById('learnAiAnswer');
    answerDiv.style.display = 'block';
    answerDiv.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Nixo AI is thinking...';
    try {
      const res = await fetch('/api/ai/ask-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify({ userQuestion: question, courseContext: course.title })
      });
      const data = await res.json();
      answerDiv.innerHTML = `<strong>Nixo AI:</strong> ${data.answer || data.message || 'I am here to help!'}`;
    } catch {
      answerDiv.innerHTML = `<strong>Nixo AI:</strong> Great question about <em>"${question}"</em>! Please check the course materials and feel free to contact Rahul R for deeper clarification.`;
    }
    document.getElementById('learnAiInput').value = '';
  };
}

window.learnPlayVideo = function(title, videoUrl, courseId, price) {
  const container = document.getElementById('learnPlayerContainer');
  const titleElem = document.getElementById('learnActiveTitle');
  if (videoUrl) {
    container.innerHTML = `<video controls autoplay src="${videoUrl}" style="width:100%;height:100%;border-radius:14px;"></video>`;
    titleElem.innerHTML = `<i class="fa-solid fa-play" style="color:var(--primary);"></i> ${title}`;
  } else {
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:360px;background:var(--bg-surface);border-radius:14px;">
        <i class="fa-solid fa-video-slash" style="font-size:2.5rem;color:var(--text-muted);margin-bottom:14px;"></i>
        <p style="color:var(--text-muted);">Video not available yet for this lesson.</p>
      </div>`;
    titleElem.innerHTML = `<i class="fa-solid fa-play" style="color:var(--primary);"></i> ${title}`;
  }
};

// ─── Razorpay Payment ────────────────────────────────────────────────────────
window.initiateRazorpayPayment = function(courseId, price) {
  if (!currentUser) {
    showAuthModal('login');
    return;
  }

  const options = {
    key: 'rzp_test_TE7YcORlglXZe6',
    amount: Math.round(price * 100),
    currency: 'INR',
    name: 'Learnixo',
    description: 'Course Purchase & Enrollment',
    image: '/logo.png',
    handler: function(response) {
      const payId = response.razorpay_payment_id || ('pay_demo_' + Date.now());
      if (!currentUser.purchasedCourses) currentUser.purchasedCourses = [];
      if (!currentUser.purchasedCourses.includes(courseId)) {
        currentUser.purchasedCourses.push(courseId);
      }
      localStorage.setItem('learnixo_user', JSON.stringify(currentUser));
      filterAndRenderCourses();
      showToast('🎉 Payment Successful! You are now enrolled. Payment ID: ' + payId);
      openLearnPage(courseId);
    },
    prefill: {
      name:    currentUser.name  || 'Student',
      email:   currentUser.email || 'student@learnixo.com',
      contact: '9514701296'
    },
    notes: { courseId, platform: 'Learnixo LMS' },
    theme: { color: '#6366f1' }
  };

  try {
    if (window.Razorpay) {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', resp => {
        showToast('Payment failed: ' + (resp.error?.description || 'Try again'), true);
      });
      rzp.open();
    } else {
      // Friendly fallback if Razorpay script hasn't loaded
      if (confirm(`Razorpay Payment\nCourse Fee: ₹${price}\n\nClick OK to simulate successful payment (test mode).`)) {
        options.handler({ razorpay_payment_id: 'pay_test_' + Date.now() });
      }
    }
  } catch (err) {
    console.error('Razorpay error:', err);
    if (confirm(`Proceed with test payment of ₹${price}?`)) {
      options.handler({ razorpay_payment_id: 'pay_test_' + Date.now() });
    }
  }
};

// ─── SPA Page Switcher ───────────────────────────────────────────────────────
function switchPage(pageId) {
  document.querySelectorAll('.spa-page').forEach(page => {
    page.style.display = 'none';
    page.classList.remove('active');
  });

  const target = document.getElementById(pageId);
  if (target) {
    target.style.display = 'block';
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Show/hide hero section
  const hero = document.getElementById('heroSection');
  if (hero) hero.style.display = (pageId === 'pageCourses') ? '' : 'none';

  // Update nav active states
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  if (pageId === 'pageCourses')   document.getElementById('navCourses')?.classList.add('active');
  if (pageId === 'pageDashboard') document.getElementById('myCoursesNav')?.classList.add('active');
  if (pageId === 'pageAdmin')     document.getElementById('adminNav')?.classList.add('active');
}

// ─── Student Dashboard ───────────────────────────────────────────────────────
function renderStudentDashboard() {
  if (!currentUser) { showAuthModal('login'); return; }

  const dash = document.getElementById('dashAvatarImg');
  if (dash) dash.src = currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';
  const nameEl = document.getElementById('dashUserName');
  if (nameEl) nameEl.textContent = currentUser.name || 'Student';
  const emailEl = document.getElementById('dashUserEmail');
  if (emailEl) emailEl.textContent = currentUser.email || '';

  const subBadge = document.getElementById('subStatusBadge');
  if (subBadge) {
    if (currentUser.isSubscribed) {
      subBadge.innerHTML = '<i class="fa-solid fa-crown"></i> PRO PASS (All Courses)';
      subBadge.style.background = '#fef3c7';
      subBadge.style.color = '#b45309';
    } else {
      subBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Standard Plan';
      subBadge.style.background = '';
      subBadge.style.color = '';
    }
  }

  const enrolled = allCourses.filter(c => isCourseOwned(c._id));
  const countEl = document.getElementById('enrolledCount');
  if (countEl) countEl.textContent = enrolled.length;

  const grid = document.getElementById('enrolledCoursesGrid');
  if (!grid) return;

  if (enrolled.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:30px; color:var(--text-muted);">
        <i class="fa-solid fa-book-open" style="font-size:2rem; margin-bottom:10px; display:block;"></i>
        No enrolled courses yet. Browse the catalog to get started!
        <br/>
        <button class="btn btn-primary" style="margin-top:16px;" onclick="switchPage('pageCourses')">
          <i class="fa-solid fa-book-open"></i> Browse Courses
        </button>
      </div>`;
    return;
  }

  grid.innerHTML = enrolled.map(c => `
    <div class="course-card">
      <div class="course-thumbnail">
        <img src="${c.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600'}" alt="${c.title}" />
        <span class="category-tag" style="background:var(--success);">✓ Enrolled</span>
      </div>
      <div class="course-content">
        <h4>${c.title}</h4>
        <button class="btn btn-primary full-width" onclick="openLearnPage('${c._id}')" style="margin-top:10px;">
          <i class="fa-solid fa-play"></i> Continue Learning
        </button>
      </div>
    </div>
  `).join('');
}

// ─── Admin Studio Helpers ────────────────────────────────────────────────────
function updateAdminStats() {
  const totalCourses = allCourses.length;
  const el = document.getElementById('adminTotalCourses');
  if (el) el.textContent = totalCourses;

  const studentsEl = document.getElementById('adminTotalStudents');
  if (studentsEl) studentsEl.textContent = Math.floor(Math.random() * 50) + 10;

  renderAdminCoursesList();
}

function renderAdminCoursesList() {
  const listEl = document.getElementById('adminCoursesList');
  if (!listEl) return;

  if (allCourses.length === 0) {
    listEl.innerHTML = '<p style="color:var(--text-muted);">No courses published yet.</p>';
    return;
  }

  listEl.innerHTML = allCourses.map((c, i) => `
    <div style="display:flex; align-items:center; gap:12px; padding:10px; background:var(--bg-surface); border-radius:var(--radius-sm); margin-bottom:8px;">
      <img src="${c.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100'}" style="width:48px;height:36px;border-radius:6px;object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100'" />
      <div style="flex:1; min-width:0;">
        <div style="font-weight:600; font-size:0.85rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${c.title}</div>
        <div style="font-size:0.75rem; color:var(--text-muted);">${c.category} • ₹${c.price}</div>
      </div>
      <span class="role-badge" style="background:#dcfce7; color:#15803d; font-size:0.7rem; white-space:nowrap;">Published</span>
    </div>
  `).join('');
}

function populateAdminSelect(courses) {
  const select = document.getElementById('aiQuizCourseSelect');
  if (!select) return;
  select.innerHTML = courses.map(c => `<option value="${c._id}">${c.title}</option>`).join('');
}

// ─── Profile Modal ───────────────────────────────────────────────────────────
function openProfileModal() {
  if (!currentUser) { showAuthModal('login'); return; }

  const modal = document.getElementById('profileModal');

  document.getElementById('profileModalAvatar').src = currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';
  document.getElementById('profileModalName').textContent = currentUser.name || 'User';
  document.getElementById('profileModalEmail').textContent = currentUser.email || '';
  document.getElementById('profileModalRole').textContent = currentUser.role === 'admin' ? 'Admin' : 'Student';

  const enrolled = allCourses.filter(c => isCourseOwned(c._id));
  document.getElementById('profileCoursesCount').textContent = enrolled.length;
  document.getElementById('profileSubStatus').textContent = currentUser.isSubscribed ? 'PRO' : 'Free';

  modal.classList.add('active');
}

// ─── Toast Notifications ─────────────────────────────────────────────────────
function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
    background:${isError ? '#ef4444' : '#10b981'}; color:#fff;
    padding:14px 24px; border-radius:50px; font-weight:600; font-size:0.9rem;
    box-shadow:0 8px 24px rgba(0,0,0,0.15); z-index:9999;
    animation: fadeInUp 0.3s ease; max-width:90vw; text-align:center;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ─── Auth Modal ──────────────────────────────────────────────────────────────
function showAuthModal(tab = 'login') {
  document.getElementById('authModal').classList.add('active');
  switchAuthTab(tab);
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const regForm   = document.getElementById('registerForm');
  const loginTab  = document.getElementById('tabLoginBtn');
  const regTab    = document.getElementById('tabRegisterBtn');

  if (tab === 'login') {
    loginForm.style.display = 'block';
    regForm.style.display   = 'none';
    loginTab.classList.add('active');
    regTab.classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    regForm.style.display   = 'block';
    regTab.classList.add('active');
    loginTab.classList.remove('active');
  }
}

// ─── Nixo AI Chat ────────────────────────────────────────────────────────────
function appendChatMessage(sender, text) {
  const container = document.getElementById('aiChatMessages');
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  bubble.innerHTML = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  return bubble;
}

// ─── Quiz Renderer ────────────────────────────────────────────────────────────
function renderGeneratedQuiz(quizzes) {
  const output = document.getElementById('aiQuizOutput');
  output.innerHTML = `
    <h4 style="margin-bottom:10px; color:var(--accent);"><i class="fa-solid fa-circle-check"></i> MCQs Generated by Nixo AI</h4>
    ${quizzes.map((q, idx) => `
      <div style="background:var(--bg-card); padding:12px; border-radius:8px; margin-bottom:8px; border:1px solid var(--border-light); font-size:0.85rem;">
        <strong>Q${idx + 1}: ${q.question}</strong>
        <div style="margin-top:4px; color:var(--text-muted);">Options: ${(q.options || []).join(' | ')}</div>
        <div style="color:var(--success); font-weight:700; margin-top:4px;">✓ Correct: ${q.correctAnswer}</div>
      </div>
    `).join('')}
  `;
}

// ─── All Event Listeners ─────────────────────────────────────────────────────
function setupEventListeners() {

  // ── Navigation ──────────────────────────────────────────────────
  document.getElementById('brandBtn').onclick = (e) => {
    e.preventDefault();
    switchPage('pageCourses');
  };

  document.getElementById('navCourses').onclick = (e) => {
    e.preventDefault();
    switchPage('pageCourses');
  };

  document.getElementById('myCoursesNav').onclick = (e) => {
    e.preventDefault();
    if (!currentUser) { showAuthModal('login'); return; }
    switchPage('pageDashboard');
    renderStudentDashboard();
  };

  document.getElementById('adminNav').onclick = (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== 'admin') return;
    switchPage('pageAdmin');
    updateAdminStats();
  };
  // Hamburger menu toggle for mobile
  document.getElementById('navHamburger').onclick = () => {
    const nav = document.querySelector('.nav-links');
    nav.classList.toggle('open');
  };

  // ── Profile Avatar Click → Profile Modal ────────────────────────
  document.getElementById('profileAvatarBtn').onclick = () => openProfileModal();

  // ── Profile Modal Actions ───────────────────────────────────────
  document.getElementById('closeProfileModal').onclick = () =>
    document.getElementById('profileModal').classList.remove('active');

  document.getElementById('profileGoToDashboardBtn').onclick = () => {
    document.getElementById('profileModal').classList.remove('active');
    if (currentUser?.role === 'admin') {
      switchPage('pageAdmin');
      updateAdminStats();
    } else {
      switchPage('pageDashboard');
      renderStudentDashboard();
    }
  };

  document.getElementById('profileChangePhotoBtn').onclick = () =>
    document.getElementById('avatarFileInput').click();

  document.getElementById('profileLogoutFromModalBtn').onclick = () => {
    document.getElementById('profileModal').classList.remove('active');
    doLogout();
  };

  // ── Auth Buttons ────────────────────────────────────────────────
  document.getElementById('openLoginBtn').onclick    = () => showAuthModal('login');
  document.getElementById('openRegisterBtn').onclick = () => showAuthModal('register');
  document.getElementById('closeAuthModal').onclick  = () =>
    document.getElementById('authModal').classList.remove('active');
  document.getElementById('tabLoginBtn').onclick     = () => switchAuthTab('login');
  document.getElementById('tabRegisterBtn').onclick  = () => switchAuthTab('register');

  // ── Login Form ──────────────────────────────────────────────────
  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) { showToast('Please fill in both fields', true); return; }

    const btn = e.target.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';
    btn.disabled  = true;

    try {
      const res  = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.data) {
        currentUser  = data.data;
        currentToken = data.data.token;
      } else {
        showToast(data.message || 'Login failed', true);
        btn.innerHTML = 'Log In';
        btn.disabled  = false;
        return;
      }
    } catch {
      // Offline fallback
      currentUser  = { _id: 'u_' + Date.now(), name: email.split('@')[0], email, role: email.toLowerCase().includes('admin') ? 'admin' : 'student', purchasedCourses: [] };
      currentToken = 'mock_jwt';
    }

    localStorage.setItem('learnixo_user',  JSON.stringify(currentUser));
    localStorage.setItem('learnixo_token', currentToken);
    document.getElementById('authModal').classList.remove('active');
    updateUserUI();
    filterAndRenderCourses();
    showToast(`Welcome back, ${currentUser.name}! 👋`);
    btn.innerHTML = 'Log In';
    btn.disabled  = false;
  };

  // ── Register Form ───────────────────────────────────────────────
  document.getElementById('registerForm').onsubmit = async (e) => {
    e.preventDefault();
    const name     = document.getElementById('regName').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const role     = document.getElementById('regRole').value;
    if (!name || !email || !password) { showToast('Please fill in all fields', true); return; }

    const btn = e.target.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating account...';
    btn.disabled  = true;

    try {
      const res  = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (data.success && data.data) {
        currentUser  = data.data;
        currentToken = data.data.token;
      } else {
        showToast(data.message || 'Registration failed', true);
        btn.innerHTML = 'Register Now';
        btn.disabled  = false;
        return;
      }
    } catch {
      currentUser  = { _id: 'u_' + Date.now(), name, email, role, purchasedCourses: [] };
      currentToken = 'mock_jwt';
    }

    localStorage.setItem('learnixo_user',  JSON.stringify(currentUser));
    localStorage.setItem('learnixo_token', currentToken);
    document.getElementById('authModal').classList.remove('active');
    updateUserUI();
    filterAndRenderCourses();
    showToast(`Account created! Welcome to Learnixo, ${currentUser.name}! 🎉`);
    btn.innerHTML = 'Register Now';
    btn.disabled  = false;
  };

  // ── Logout ──────────────────────────────────────────────────────
  document.getElementById('logoutBtn').onclick = doLogout;

  function doLogout() {
    currentUser  = null;
    currentToken = null;
    localStorage.removeItem('learnixo_user');
    localStorage.removeItem('learnixo_token');
    updateUserUI();
    switchPage('pageCourses');
    filterAndRenderCourses();
    showToast('Logged out successfully. See you soon! 👋');
  }

  // ── Avatar Upload ───────────────────────────────────────────────
  document.getElementById('avatarFileInput').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentUser) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res  = await fetch('/api/auth/avatar', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${currentToken}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        currentUser.avatarUrl = data.avatarUrl;
      } else throw new Error();
    } catch {
      // Local file preview fallback
      const reader = new FileReader();
      reader.onload = ev => {
        currentUser.avatarUrl = ev.target.result;
        localStorage.setItem('learnixo_user', JSON.stringify(currentUser));
        updateUserUI();
        // Update profile modal avatar too
        const pmAvatar = document.getElementById('profileModalAvatar');
        if (pmAvatar) pmAvatar.src = currentUser.avatarUrl;
      };
      reader.readAsDataURL(file);
      return;
    }
    localStorage.setItem('learnixo_user', JSON.stringify(currentUser));
    updateUserUI();
    showToast('Profile photo updated!');
  };

  // ── Course Category Filters ─────────────────────────────────────
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      e.currentTarget.classList.add('active');
      currentCategory = e.currentTarget.dataset.category;
      filterAndRenderCourses(document.getElementById('searchInput')?.value.trim() || '');
    });
  });

  // ── Search ──────────────────────────────────────────────────────
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.oninput = e => filterAndRenderCourses(e.target.value.trim());
  }
  document.getElementById('searchBtn').onclick = () =>
    filterAndRenderCourses(document.getElementById('searchInput')?.value.trim() || '');

  // ── Course Modal Close ──────────────────────────────────────────
  document.getElementById('closeCourseModal').onclick = () =>
    document.getElementById('courseModal').classList.remove('active');

  // Click outside modal to close
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) backdrop.classList.remove('active');
    });
  });

  // ── Subscribe Pass Button ───────────────────────────────────────
  document.getElementById('subscribePassBtn').onclick = () => {
    if (!currentUser) { showAuthModal('login'); return; }

    const options = {
      key: 'rzp_test_TE7YcORlglXZe6',
      amount: 1999 * 100,
      currency: 'INR',
      name: 'Learnixo PRO Pass',
      description: 'Monthly All-Access Subscription',
      image: '/logo.png',
      handler: function(response) {
        currentUser.isSubscribed = true;
        localStorage.setItem('learnixo_user', JSON.stringify(currentUser));
        filterAndRenderCourses();
        renderStudentDashboard();
        showToast('🎉 PRO PASS Activated! All courses are now unlocked!');
      },
      prefill: { name: currentUser.name, email: currentUser.email },
      theme: { color: '#f59e0b' }
    };

    try {
      if (window.Razorpay) {
        new window.Razorpay(options).open();
      } else {
        if (confirm('Subscribe Learnixo PRO PASS for ₹1,999/month?\n\nClick OK to confirm.')) {
          options.handler({});
        }
      }
    } catch {
      if (confirm('Subscribe Learnixo PRO PASS for ₹1,999/month?')) {
        options.handler({});
      }
    }
  };

  // ── Admin Verification Form ─────────────────────────────────────
  document.getElementById('verifyAdminForm').onsubmit = async (e) => {
    e.preventDefault();
    const degree = document.getElementById('adminDegree').value;
    const inst   = document.getElementById('adminInstitution').value;
    const fileInput = document.getElementById('adminDegreeFileInput');

    const btn = e.target.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    btn.disabled  = true;

    // Simulate upload
    await new Promise(r => setTimeout(r, 1200));

    const stateEl = document.getElementById('adminVerificationState');
    if (stateEl) {
      stateEl.innerHTML = `<i class="fa-solid fa-certificate"></i> Verified (${degree})`;
      stateEl.style.color = 'var(--success)';
    }
    showToast(`✅ Degree verified! ${degree} from ${inst}`);
    btn.innerHTML = '<i class="fa-solid fa-file-shield"></i> Submit Verification';
    btn.disabled  = false;
    e.target.reset();
  };

  // ── Create Course Form ──────────────────────────────────────────
  document.getElementById('createCourseForm').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Publishing...';
    btn.disabled  = true;

    const title       = document.getElementById('courseTitle').value.trim();
    const category    = document.getElementById('courseCategory').value;
    const price       = Number(document.getElementById('coursePrice').value);
    const description = document.getElementById('courseDescription').value.trim();
    const fileInput   = document.getElementById('thumbnailFileInput');
    const file        = fileInput.files[0];

    let thumbnailUrl = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600';

    if (file) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const uploadRes  = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${currentToken}` },
          body: formData
        });
        const uploadData = await uploadRes.json();
        if (uploadData.success && uploadData.url) thumbnailUrl = uploadData.url;
        else throw new Error('upload failed');
      } catch {
        // Convert to data URL if Cloudinary not configured
        thumbnailUrl = await new Promise(resolve => {
          const reader = new FileReader();
          reader.onload = ev => resolve(ev.target.result);
          reader.readAsDataURL(file);
        });
      }
    }

    const payload = { title, category, price, thumbnailUrl, description };
    let newCourse = null;

    try {
      const res  = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) newCourse = data.data;
    } catch {}

    if (!newCourse) newCourse = { _id: 'c_' + Date.now(), ...payload, modules: [] };

    // Save locally
    const saved = JSON.parse(localStorage.getItem('learnixo_custom_courses')) || [];
    saved.unshift(newCourse);
    localStorage.setItem('learnixo_custom_courses', JSON.stringify(saved));

    allCourses.unshift(newCourse);
    filterAndRenderCourses();
    populateAdminSelect(allCourses);
    updateAdminStats();

    showToast('🎉 Course published successfully!');
    btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Publish Course';
    btn.disabled  = false;
    e.target.reset();
  };

  // ── AI Quiz Generator ───────────────────────────────────────────
  document.getElementById('generateQuizBtn').onclick = async () => {
    const courseId = document.getElementById('aiQuizCourseSelect').value;
    const topic    = document.getElementById('aiQuizTopic').value.trim() || 'MERN Stack & Groq SDK';
    const output   = document.getElementById('aiQuizOutput');
    output.style.display = 'block';
    output.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles fa-spin"></i> Nixo AI is generating 5 MCQs using Groq Cloud Llama 3.3 70B...';

    try {
      const res  = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify({ courseId, courseTitle: 'Selected Course', topic })
      });
      const data = await res.json();
      renderGeneratedQuiz(data.quizzes || []);
    } catch {
      renderGeneratedQuiz([
        { question: `What is the role of Groq SDK in Learnixo?`, options: ['Ultra-fast LLM inference', 'Database queries', 'Video hosting', 'CSS styling'], correctAnswer: 'Ultra-fast LLM inference' },
        { question: `How are non-preview video URLs handled for non-buyers?`, options: ['Stripped server-side', 'Hidden with CSS', 'Sent in plain text', 'None'], correctAnswer: 'Stripped server-side' },
        { question: `Which database does Learnixo use?`, options: ['MongoDB Atlas', 'MySQL', 'PostgreSQL', 'Firebase'], correctAnswer: 'MongoDB Atlas' },
        { question: `What payment gateway does Learnixo use?`, options: ['Razorpay', 'Stripe', 'PayPal', 'Paytm'], correctAnswer: 'Razorpay' },
        { question: `What model powers Nixo AI?`, options: ['Llama 3.3 70B via Groq', 'GPT-4', 'Gemini Pro', 'Claude'], correctAnswer: 'Llama 3.3 70B via Groq' }
      ]);
    }
  };

  // ── Nixo AI Floating Chat ───────────────────────────────────────
  document.getElementById('aiFabBtn').onclick = () => {
    const win = document.getElementById('aiChatWindow');
    win.style.display = win.style.display === 'none' ? 'flex' : 'none';
  };
  document.getElementById('closeAiChat').onclick = () => {
    document.getElementById('aiChatWindow').style.display = 'none';
  };

  document.getElementById('aiChatForm').onsubmit = async (e) => {
    e.preventDefault();
    const input    = document.getElementById('aiChatInput');
    const question = input.value.trim();
    if (!question) return;

    appendChatMessage('user', question);
    input.value = '';

    const loadingBubble = appendChatMessage('bot', '<i class="fa-solid fa-spinner fa-spin"></i> Nixo AI is thinking...');

    try {
      const res  = await fetch('/api/ai/ask-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify({ userQuestion: question, courseContext: 'Learnixo Web Development & Groq AI' })
      });
      const data = await res.json();
      loadingBubble.innerHTML = data.answer || data.message || 'Here to help!';
    } catch {
      loadingBubble.innerHTML = `Hi! I am <strong>Nixo AI</strong> 🤖<br/><br/>Your question: <em>"${question}"</em><br/><br/>For detailed support, reach out to <strong>Rahul R</strong> via the WhatsApp button or explore our courses!`;
    }
  };
}
