/**
 * script1.js — Personal Budget Tracker
 * Handles all frontend logic: CRUD operations via the REST API,
 * filtering, summary totals, and monthly trends chart.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ── Configuration ─────────────────────────────────────────────────────────
  const API_BASE = '/api/entries';

  // ── DOM References ────────────────────────────────────────────────────────
  const entryForm = document.getElementById('entryForm');
  const editForm = document.getElementById('editEntryForm');
  const modalOverlay = document.getElementById('modalOverlay');
  const cancelEditBtn = document.getElementById('cancelEdit');
  const entriesTableBody = document.getElementById('entriesTable').getElementsByTagName('tbody')[0];
  const totalIncomeEl = document.getElementById('totalIncome');
  const totalExpensesEl = document.getElementById('totalExpenses');
  const balanceEl = document.getElementById('balance');
  const filterType = document.getElementById('filterType');
  const filterCategory = document.getElementById('filterCategory');
  const loadingMsg = document.getElementById('loadingMsg');
  const emptyMsg = document.getElementById('emptyMsg');
  const addError = document.getElementById('addError');
  const editError = document.getElementById('editError');

  // Track which entry is being edited (by its MySQL id)
  let editingEntryId = null;

  // Chart.js instance (kept so we can destroy/recreate on re-render)
  let trendsChart = null;

  // ── Set default date for Add form to today ────────────────────────────────
  document.getElementById('addDate').value = new Date().toISOString().split('T')[0];

  // ── Event Listeners ───────────────────────────────────────────────────────
  entryForm.addEventListener('submit', handleAddEntry);
  editForm.addEventListener('submit', handleEditSubmit);
  cancelEditBtn.addEventListener('click', closeEditModal);
  filterType.addEventListener('change', fetchAndRender);
  filterCategory.addEventListener('change', fetchAndRender);

  // Close modal when clicking the overlay background
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeEditModal();
  });

  // ── API Helpers ───────────────────────────────────────────────────────────

  /**
   * Fetch entries from the API, applying the current filter values.
   * Then re-render the table, summary, and chart.
   */
  async function fetchAndRender() {
    loadingMsg.classList.remove('vanish');
    emptyMsg.classList.add('vanish');
    entriesTableBody.innerHTML = '';

    const type = filterType.value;
    const category = filterCategory.value;
    const params = new URLSearchParams({ type, category });

    try {
      const res = await fetch(`${API_BASE}?${params}`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const { data: entries } = await res.json();

      loadingMsg.classList.add('vanish');
      renderTable(entries);
      updateSummary(entries);
      renderTrendsChart(entries);
    } catch (err) {
      loadingMsg.classList.add('vanish');
      showGlobalError('Could not load entries. Is the server running?');
      console.error('Fetch error:', err);
    }
  }

  // ── Render Table ──────────────────────────────────────────────────────────

  /**
   * Renders all entry rows into the entries table.
   * @param {Array} entries - Array of entry objects from the API
   */
  function renderTable(entries) {
    if (entries.length === 0) {
      emptyMsg.classList.remove('vanish');
      return;
    }

    entries.forEach((entry) => {
      const row = entriesTableBody.insertRow();
      const formattedAmount = `$${Number(entry.amount).toFixed(2)}`;
      const formattedDate = new Date(entry.date).toLocaleDateString('en-AU', {
        day: '2-digit', month: 'short', year: 'numeric'
      });

      row.innerHTML = `
        <td>${escapeHtml(entry.description)}</td>
        <td>${formattedAmount}</td>
        <td><span class="badge badge-${entry.type}">${entry.type}</span></td>
        <td style="text-transform: capitalize;">${entry.category}</td>
        <td>${formattedDate}</td>
        <td class="actions-cell">
          <button class="btn btn-edit edit-btn" aria-label="Edit entry">✏️ Edit</button>
          <button class="btn btn-delete delete-btn" aria-label="Delete entry">🗑 Delete</button>
        </td>
      `;

      row.querySelector('.edit-btn').addEventListener('click', () => openEditModal(entry));
      row.querySelector('.delete-btn').addEventListener('click', () => handleDeleteEntry(entry.id, row));
    });
  }

  // ── Summary Totals ────────────────────────────────────────────────────────

  /**
   * Recalculates and displays income, expense, and balance totals.
   * Note: totals are always computed over ALL entries (unfiltered)
   * to reflect true account state.
   */
  function updateSummary(entries) {
    let totalIncome = 0;
    let totalExpense = 0;

    entries.forEach((entry) => {
      if (entry.type === 'income') totalIncome += Number(entry.amount);
      if (entry.type === 'expense') totalExpense += Number(entry.amount);
    });

    const balance = totalIncome - totalExpense;

    totalIncomeEl.textContent = `$${totalIncome.toFixed(2)}`;
    totalExpensesEl.textContent = `$${totalExpense.toFixed(2)}`;
    balanceEl.textContent = `$${balance.toFixed(2)}`;

    // Visually highlight negative balance
    balanceEl.style.color = balance < 0 ? 'var(--color-expense)' : '';
  }

  // ── Monthly Trends Chart ──────────────────────────────────────────────────

  /**
   * Renders a grouped bar chart showing monthly income vs expenses.
   * @param {Array} entries - Array of entry objects
   */
  function renderTrendsChart(entries) {
    const monthly = {};

    entries.forEach((entry) => {
      const d = new Date(entry.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!monthly[key]) monthly[key] = { income: 0, expense: 0 };
      if (entry.type === 'income') monthly[key].income += Number(entry.amount);
      if (entry.type === 'expense') monthly[key].expense += Number(entry.amount);
    });

    // Sort months chronologically
    const labels = Object.keys(monthly).sort();
    const incomeData = labels.map((k) => monthly[k].income);
    const expenseData = labels.map((k) => monthly[k].expense);

    // Format labels as "Jan 2025"
    const formattedLabels = labels.map((k) => {
      const [year, month] = k.split('-');
      return new Date(year, month - 1).toLocaleDateString('en-AU', { month: 'short', year: 'numeric' });
    });

    const ctx = document.getElementById('trendsChart').getContext('2d');
    if (trendsChart) trendsChart.destroy();

    trendsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: formattedLabels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            backgroundColor: 'rgba(16, 185, 129, 0.7)',
            borderColor: 'rgba(16, 185, 129, 1)',
            borderWidth: 1,
            borderRadius: 4,
          },
          {
            label: 'Expenses',
            data: expenseData,
            backgroundColor: 'rgba(239, 68, 68, 0.7)',
            borderColor: 'rgba(239, 68, 68, 1)',
            borderWidth: 1,
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            callbacks: {
              label: (ctx) => ` $${ctx.parsed.y.toFixed(2)}`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (val) => `$${val}`,
            },
          },
        },
      },
    });
  }

  // ── CREATE ────────────────────────────────────────────────────────────────

  /**
   * Handles the Add Entry form submission.
   * Validates inputs, posts to the API, then refreshes the view.
   */
  async function handleAddEntry(event) {
    event.preventDefault();
    addError.textContent = '';

    const description = document.getElementById('addDescription').value.trim();
    const amount = parseFloat(document.getElementById('addAmount').value);
    const date = document.getElementById('addDate').value;
    const type = document.getElementById('addType').value;
    const category = document.getElementById('addCategory').value;

    // Client-side validation
    if (!description || isNaN(amount) || amount <= 0 || !date) {
      addError.textContent = 'Please fill in all fields with valid values.';
      return;
    }

    const submitBtn = entryForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Adding…';

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, amount, date, type, category }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add entry');

      // Reset form and refresh
      entryForm.reset();
      document.getElementById('addDate').value = new Date().toISOString().split('T')[0];
      fetchAndRender();
    } catch (err) {
      addError.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = '+ Add Entry';
    }
  }

  // ── DELETE ────────────────────────────────────────────────────────────────

  /**
   * Deletes an entry by ID after a confirmation prompt.
   * Optimistically removes the row from the DOM for instant feedback.
   * @param {number} id  - MySQL entry id
   * @param {HTMLElement} row - The table row element to remove
   */
  async function handleDeleteEntry(id, row) {
    if (!confirm('Delete this entry? This cannot be undone.')) return;

    // Optimistic UI: fade and remove row immediately
    row.style.transition = 'opacity 0.3s';
    row.style.opacity = '0';

    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete entry');
      fetchAndRender();
    } catch (err) {
      row.style.opacity = '1'; // Restore row on failure
      showGlobalError(err.message);
    }
  }

  // ── UPDATE ────────────────────────────────────────────────────────────────

  /**
   * Opens the edit modal and populates fields with the selected entry's data.
   * @param {Object} entry - The entry object to edit
   */
  function openEditModal(entry) {
    editingEntryId = entry.id;
    editError.textContent = '';

    document.getElementById('editDescription').value = entry.description;
    document.getElementById('editAmount').value = entry.amount;
    document.getElementById('editDate').value = new Date(entry.date).toISOString().split('T')[0];
    document.getElementById('editType').value = entry.type;
    document.getElementById('editCategory').value = entry.category;

    modalOverlay.classList.remove('vanish');
    document.getElementById('editDescription').focus();
  }

  function closeEditModal() {
    modalOverlay.classList.add('vanish');
    editingEntryId = null;
  }

  /**
   * Handles the Edit Entry form submission.
   * Sends a PUT request to the API with the updated values.
   */
  async function handleEditSubmit(event) {
    event.preventDefault();
    editError.textContent = '';

    const description = document.getElementById('editDescription').value.trim();
    const amount = parseFloat(document.getElementById('editAmount').value);
    const date = document.getElementById('editDate').value;
    const type = document.getElementById('editType').value;
    const category = document.getElementById('editCategory').value;

    // Client-side validation
    if (!description || isNaN(amount) || amount <= 0 || !date) {
      editError.textContent = 'Please fill in all fields with valid values.';
      return;
    }

    const submitBtn = editForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving…';

    try {
      const res = await fetch(`${API_BASE}/${editingEntryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, amount, date, type, category }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update entry');

      closeEditModal();
      fetchAndRender();
    } catch (err) {
      editError.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save Changes';
    }
  }

  // ── Utility Helpers ───────────────────────────────────────────────────────

  /**
   * Escapes HTML special characters to prevent XSS in rendered content.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Shows a temporary error banner at the top of the entry table.
   * @param {string} message
   */
  function showGlobalError(message) {
    emptyMsg.textContent = `⚠️ ${message}`;
    emptyMsg.classList.remove('vanish');
  }

  // ── Initial Load ──────────────────────────────────────────────────────────
  fetchAndRender();

});
