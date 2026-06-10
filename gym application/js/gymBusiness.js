/* ============================================================
   SOLO LEVELING GYM SYSTEM — Gym Business / Member Management
   Dashboard metrics, member directory, CRUD operations
   ============================================================ */

(function () {
  'use strict';

  // ---- Sample Member Data ----
  const DEFAULT_MEMBERS = [
    { id: 1, name: 'Sung Jin-Woo', joinDate: '2024-01-15', status: 'active', plan: 'Annual', amount: 12000, phone: '555-0101', email: 'jinwoo@hunters.kr' },
    { id: 2, name: 'Cha Hae-In', joinDate: '2024-02-20', status: 'active', plan: 'Monthly', amount: 1500, phone: '555-0102', email: 'haein@hunters.kr' },
    { id: 3, name: 'Yoo Jin-Ho', joinDate: '2024-03-10', status: 'pending', plan: 'Quarterly', amount: 4000, phone: '555-0103', email: 'jinho@hunters.kr' },
    { id: 4, name: 'Goto Ryuji', joinDate: '2023-06-01', status: 'expired', plan: 'Annual', amount: 12000, phone: '555-0104', email: 'goto@hunters.jp' },
    { id: 5, name: 'Liu Zhigang', joinDate: '2024-01-01', status: 'active', plan: 'Annual', amount: 12000, phone: '555-0105', email: 'zhigang@hunters.cn' },
    { id: 6, name: 'Thomas Andre', joinDate: '2023-09-15', status: 'expired', plan: 'Monthly', amount: 1500, phone: '555-0106', email: 'thomas@hunters.us' },
    { id: 7, name: 'Baek Yoonho', joinDate: '2024-04-01', status: 'pending', plan: 'Monthly', amount: 1500, phone: '555-0107', email: 'yoonho@hunters.kr' },
    { id: 8, name: 'Choi Jong-In', joinDate: '2024-05-10', status: 'active', plan: 'Quarterly', amount: 4000, phone: '555-0108', email: 'jongin@hunters.kr' },
    { id: 9, name: 'Hwang Dong-Su', joinDate: '2023-11-20', status: 'expired', plan: 'Annual', amount: 12000, phone: '555-0109', email: 'dongsu@hunters.us' },
    { id: 10, name: 'Min Byung-Gu', joinDate: '2024-06-01', status: 'active', plan: 'Monthly', amount: 1500, phone: '555-0110', email: 'byunggu@hunters.kr' },
    { id: 11, name: 'Lim Tae-Gyu', joinDate: '2024-02-14', status: 'pending', plan: 'Quarterly', amount: 4000, phone: '555-0111', email: 'taegyu@hunters.kr' },
    { id: 12, name: 'Park Heejin', joinDate: '2024-07-22', status: 'active', plan: 'Annual', amount: 12000, phone: '555-0112', email: 'heejin@hunters.kr' },
  ];

  // ---- State ----
  let members = [];
  let searchQuery = '';
  let filterStatus = 'all';

  function loadMembers() {
    const saved = localStorage.getItem('soloLevelingMembers');
    if (saved) {
      try { members = JSON.parse(saved); } catch (e) { members = [...DEFAULT_MEMBERS]; }
    } else {
      members = [...DEFAULT_MEMBERS];
    }
  }

  function saveMembers() {
    localStorage.setItem('soloLevelingMembers', JSON.stringify(members));
  }

  function getNextId() {
    return members.length > 0 ? Math.max(...members.map(m => m.id)) + 1 : 1;
  }

  // ---- Metrics ----
  function getMetrics() {
    const total = members.length;
    const active = members.filter(m => m.status === 'active').length;
    const expired = members.filter(m => m.status === 'expired').length;
    const pending = members.filter(m => m.status === 'pending').length;
    const totalRevenue = members.filter(m => m.status === 'active').reduce((s, m) => s + m.amount, 0);
    const pendingRevenue = members.filter(m => m.status === 'pending').reduce((s, m) => s + m.amount, 0);
    return { total, active, expired, pending, totalRevenue, pendingRevenue };
  }

  // ---- Filtered Members ----
  function getFilteredMembers() {
    let list = [...members];
    if (filterStatus !== 'all') {
      list = list.filter(m => m.status === filterStatus);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.includes(q)
      );
    }
    return list;
  }

  // ---- Render ----
  function render() {
    const page = document.getElementById('page-members');
    if (!page) return;

    const m = getMetrics();
    const filtered = getFilteredMembers();

    page.innerHTML = `
      <div class="page-header">
        <h2 class="page-title">👥 GYM MEMBERS</h2>
        <p class="page-subtitle">Hunter Association — Membership Management Portal</p>
      </div>

      <!-- Metric Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🏛️</div>
          <div class="stat-value">${m.total}</div>
          <div class="stat-label">Total Hunters</div>
        </div>
        <div class="stat-card success">
          <div class="stat-icon">✅</div>
          <div class="stat-value">${m.active}</div>
          <div class="stat-label">Active Members</div>
        </div>
        <div class="stat-card danger">
          <div class="stat-icon">⚠️</div>
          <div class="stat-value">${m.expired}</div>
          <div class="stat-label">Expired Members</div>
        </div>
        <div class="stat-card warning">
          <div class="stat-icon">⏳</div>
          <div class="stat-value">${m.pending}</div>
          <div class="stat-label">Pending Payment</div>
        </div>
        <div class="stat-card gold">
          <div class="stat-icon">💰</div>
          <div class="stat-value">₹${m.totalRevenue.toLocaleString()}</div>
          <div class="stat-label">Active Revenue</div>
        </div>
        <div class="stat-card" style="border-color:rgba(255,145,0,.22)">
          <div class="stat-icon">📋</div>
          <div class="stat-value warning">₹${m.pendingRevenue.toLocaleString()}</div>
          <div class="stat-label">Pending Revenue</div>
        </div>
      </div>

      <!-- Actions Bar -->
      <div class="member-actions-bar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input type="text" id="memberSearch" placeholder="Search hunters by name, email, or phone..." value="${searchQuery}">
        </div>
        <div class="flex gap-sm flex-wrap">
          <select class="form-select" id="statusFilter" style="width:auto;min-width:140px;padding:10px 14px;font-size:.82rem">
            <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>All Status</option>
            <option value="active" ${filterStatus === 'active' ? 'selected' : ''}>Active</option>
            <option value="expired" ${filterStatus === 'expired' ? 'selected' : ''}>Expired</option>
            <option value="pending" ${filterStatus === 'pending' ? 'selected' : ''}>Pending</option>
          </select>
          <button class="btn btn-primary" id="addMemberBtn">+ Register Hunter</button>
        </div>
      </div>

      <!-- Member Table -->
      <div class="glass-panel" style="padding:0;overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Hunter Name</th>
              <th>Join Date</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? `
              <tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-muted)">
                No hunters found matching your search.
              </td></tr>
            ` : filtered.map(member => `
              <tr>
                <td style="font-family:var(--font-display);color:var(--color-primary);font-size:.8rem">#${String(member.id).padStart(3, '0')}</td>
                <td>
                  <div style="font-weight:600">${member.name}</div>
                  <div style="font-size:.72rem;color:var(--text-muted)">${member.email}</div>
                </td>
                <td style="font-size:.82rem">${formatDate(member.joinDate)}</td>
                <td><span style="font-size:.78rem;font-weight:500">${member.plan}</span></td>
                <td style="font-family:var(--font-display);font-size:.82rem;color:var(--color-accent)">₹${member.amount.toLocaleString()}</td>
                <td><span class="badge badge-${member.status}">${member.status.toUpperCase()}</span></td>
                <td style="font-size:.8rem">${member.phone}</td>
                <td>
                  <div class="flex gap-sm">
                    ${member.status === 'expired' ? `<button class="btn btn-ghost btn-sm" onclick="window._renewMember(${member.id})">Renew</button>` : ''}
                    ${member.status === 'pending' ? `<button class="btn btn-accent btn-sm" onclick="window._markPaid(${member.id})">Mark Paid</button>` : ''}
                    <button class="btn btn-sm" style="color:var(--color-danger);border:1px solid rgba(255,56,96,.2);padding:6px 12px" onclick="window._deleteMember(${member.id})">✕</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div style="margin-top:16px;font-size:.78rem;color:var(--text-muted);text-align:right">
        Showing ${filtered.length} of ${m.total} hunters
      </div>
    `;

    // Bind events
    document.getElementById('memberSearch')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
    });

    document.getElementById('statusFilter')?.addEventListener('change', (e) => {
      filterStatus = e.target.value;
      render();
    });

    document.getElementById('addMemberBtn')?.addEventListener('click', openAddMemberModal);
  }

  // ---- Date Formatter ----
  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  // ---- Add Member Modal ----
  function openAddMemberModal() {
    const html = `
      <div class="modal-header">
        <h3 class="modal-title">⚔️ REGISTER NEW HUNTER</h3>
        <button class="modal-close" onclick="window.closeModal()">✕</button>
      </div>
      <div class="form-group">
        <label class="form-label">Hunter Name</label>
        <input type="text" class="form-input" id="newMemberName" placeholder="Enter hunter name">
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" class="form-input" id="newMemberEmail" placeholder="hunter@example.com">
      </div>
      <div class="form-group">
        <label class="form-label">Phone</label>
        <input type="tel" class="form-input" id="newMemberPhone" placeholder="555-0100">
      </div>
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Membership Plan</label>
          <select class="form-select" id="newMemberPlan">
            <option value="Monthly">Monthly — ₹1,500</option>
            <option value="Quarterly">Quarterly — ₹4,000</option>
            <option value="Annual">Annual — ₹12,000</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Payment Status</label>
          <select class="form-select" id="newMemberStatus">
            <option value="active">Paid (Active)</option>
            <option value="pending">Pending Payment</option>
          </select>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" onclick="window.closeModal()">Cancel</button>
        <button class="btn btn-primary" id="submitNewMember">Register Hunter</button>
      </div>
    `;
    window.openModal(html);

    // Wait for DOM update then bind submit
    setTimeout(() => {
      document.getElementById('submitNewMember')?.addEventListener('click', () => {
        const name = document.getElementById('newMemberName')?.value.trim();
        const email = document.getElementById('newMemberEmail')?.value.trim();
        const phone = document.getElementById('newMemberPhone')?.value.trim();
        const plan = document.getElementById('newMemberPlan')?.value;
        const status = document.getElementById('newMemberStatus')?.value;

        if (!name) {
          window.showSystemNotification('⚠️ Hunter name is required!');
          return;
        }

        const planAmounts = { Monthly: 1500, Quarterly: 4000, Annual: 12000 };

        members.push({
          id: getNextId(),
          name,
          joinDate: new Date().toISOString().split('T')[0],
          status,
          plan,
          amount: planAmounts[plan] || 1500,
          phone: phone || 'N/A',
          email: email || 'N/A',
        });

        saveMembers();
        window.closeModal();
        render();
        window.showSystemNotification(`✅ ${name} has been registered as a Hunter!`);
      });
    }, 100);
  }

  // ---- Member Actions ----
  window._renewMember = function (id) {
    const member = members.find(m => m.id === id);
    if (member) {
      member.status = 'active';
      member.joinDate = new Date().toISOString().split('T')[0];
      saveMembers();
      render();
      window.showSystemNotification(`🔄 ${member.name}'s membership has been renewed!`);
    }
  };

  window._markPaid = function (id) {
    const member = members.find(m => m.id === id);
    if (member) {
      member.status = 'active';
      saveMembers();
      render();
      window.showSystemNotification(`💰 ${member.name}'s payment has been confirmed!`);
    }
  };

  window._deleteMember = function (id) {
    const member = members.find(m => m.id === id);
    if (!member) return;

    const html = `
      <div class="modal-header">
        <h3 class="modal-title">⚠️ CONFIRM REMOVAL</h3>
        <button class="modal-close" onclick="window.closeModal()">✕</button>
      </div>
      <p style="color:var(--text-secondary);margin-bottom:24px;line-height:1.7">
        Are you sure you want to remove <strong style="color:var(--color-danger)">${member.name}</strong> from the Hunter Association?
        This action cannot be undone.
      </p>
      <div class="modal-actions">
        <button class="btn btn-ghost" onclick="window.closeModal()">Cancel</button>
        <button class="btn btn-danger" id="confirmDelete">Remove Hunter</button>
      </div>
    `;
    window.openModal(html);

    setTimeout(() => {
      document.getElementById('confirmDelete')?.addEventListener('click', () => {
        members = members.filter(m => m.id !== id);
        saveMembers();
        window.closeModal();
        render();
        window.showSystemNotification(`❌ ${member.name} has been removed.`);
      });
    }, 100);
  };

  // ---- Init ----
  window.initGymBusiness = function () {
    loadMembers();
    render();
  };

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.initGymBusiness());
  } else {
    window.initGymBusiness();
  }
})();
