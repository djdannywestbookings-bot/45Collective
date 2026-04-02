/* ========================================
   INVOICE DASHBOARD JAVASCRIPT
   ======================================== */

// Sample invoice data (will be replaced with actual data from backend)
let invoices = JSON.parse(localStorage.getItem('invoices')) || [
    {
        id: 'INV-001001',
        date: '2026-03-01',
        customer: 'Sarah Johnson',
        email: 'sarah@example.com',
        title: '2026 Fort Worth Art Fair - DJ Services',
        status: 'paid',
        amount: 2500.00,
        viewed: true,
        overdueDays: 0
    },
    {
        id: 'INV-001002',
        date: '2026-02-15',
        customer: 'Michael Chen',
        email: 'michael@example.com',
        title: 'Corporate Gala - Live Band',
        status: 'overdue',
        amount: 4500.00,
        viewed: false,
        overdueDays: 12
    },
    {
        id: 'INV-001003',
        date: '2026-03-05',
        customer: 'Emily Rodriguez',
        email: 'emily@example.com',
        title: 'Wedding Reception - Full Package',
        status: 'partial',
        amount: 3800.00,
        viewed: true,
        overdueDays: 0
    },
    {
        id: 'INV-001004',
        date: '2026-03-10',
        customer: 'David Park',
        email: 'david@example.com',
        title: 'Product Launch - Photo Booth',
        status: 'pending',
        amount: 1200.00,
        viewed: false,
        overdueDays: 0
    },
    {
        id: 'INV-001005',
        date: '2026-01-20',
        customer: 'Lisa Thompson',
        email: 'lisa@example.com',
        title: 'New Year\'s Eve Party - DJ & Lighting',
        status: 'refunded',
        amount: 3200.00,
        viewed: true,
        overdueDays: 0
    },
    {
        id: 'INV-001006',
        date: '2026-02-28',
        customer: 'James Wilson',
        email: 'james@example.com',
        title: 'Birthday Celebration - Solo Performer',
        status: 'deposit',
        amount: 800.00,
        viewed: true,
        overdueDays: 0
    },
    {
        id: 'INV-001007',
        date: '2026-02-10',
        customer: 'Amanda Foster',
        email: 'amanda@example.com',
        title: 'Charity Event - Marketing Models',
        status: 'canceled',
        amount: 1500.00,
        viewed: true,
        overdueDays: 0
    }
];

// State management
let currentPage = 1;
const itemsPerPage = 10;
let currentSort = { column: 'date', direction: 'desc' };
let filteredInvoices = [...invoices];

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    initDashboard();
});

function initDashboard() {
    updateSummaryBar();
    renderInvoiceTable();
    setupEventListeners();
    setupSorting();
}

// Update Summary Bar with progress
function updateSummaryBar() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const paidInvoices = invoices.filter(inv => 
        inv.status === 'paid' && new Date(inv.date) >= thirtyDaysAgo
    );
    
    const overdueInvoices = invoices.filter(inv => inv.status === 'overdue');
    
    const paidAmount = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const overdueAmount = overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalAmount = paidAmount + overdueAmount;
    
    // Update amounts
    document.getElementById('paidAmount').textContent = formatCurrency(paidAmount);
    document.getElementById('overdueAmount').textContent = formatCurrency(overdueAmount);
    
    // Update progress bar
    const paidPercent = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;
    const overduePercent = totalAmount > 0 ? (overdueAmount / totalAmount) * 100 : 0;
    
    document.getElementById('paidProgress').style.width = `${paidPercent}%`;
    document.getElementById('overdueProgress').style.width = `${overduePercent}%`;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Get status badge HTML
function getStatusBadge(status, overdueDays = 0) {
    const statusConfig = {
        paid: { label: 'Paid', class: 'paid' },
        partial: { label: 'Partially Paid', class: 'partial' },
        pending: { label: 'Pending', class: 'pending' },
        overdue: { label: 'Overdue', class: 'overdue' },
        refunded: { label: 'Refunded', class: 'refunded' },
        canceled: { label: 'Canceled', class: 'canceled' },
        deposit: { label: 'Deposit Made', class: 'deposit' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    let overdueText = '';
    
    if (status === 'overdue' && overdueDays > 0) {
        overdueText = `<span class="overdue-days">By ${overdueDays} days</span>`;
    }
    
    return `<span class="status-badge ${config.class}">${config.label} ${overdueText}</span>`;
}

// Render invoice table
function renderInvoiceTable() {
    const tbody = document.getElementById('invoiceTableBody');
    const emptyState = document.getElementById('emptyInvoices');
    const table = document.getElementById('invoiceTable');
    
    if (filteredInvoices.length === 0) {
        table.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    table.style.display = 'table';
    emptyState.style.display = 'none';
    
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageInvoices = filteredInvoices.slice(startIndex, endIndex);
    
    tbody.innerHTML = pageInvoices.map(invoice => `
        <tr data-id="${invoice.id}">
            <td>${formatDate(invoice.date)}</td>
            <td>
                <div class="customer-cell">
                    <span class="customer-name">${invoice.customer}</span>
                    <span class="viewed-status ${invoice.viewed ? 'viewed' : 'not-viewed'}">
                        ${invoice.viewed ? '✓ Viewed' : 'Not viewed'}
                    </span>
                </div>
            </td>
            <td>${invoice.id}</td>
            <td>${invoice.title}</td>
            <td>${getStatusBadge(invoice.status, invoice.overdueDays)}</td>
            <td>${formatCurrency(invoice.amount)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view-btn" title="View" data-id="${invoice.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                    <button class="action-btn edit-btn" title="Edit" data-id="${invoice.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="action-btn delete" title="Delete" data-id="${invoice.id}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updatePagination();
    setupActionButtons();
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = totalPages || 1;
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage >= totalPages;
}

// Setup sorting
function setupSorting() {
    const headers = document.querySelectorAll('.invoice-table th.sortable');
    
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const column = header.dataset.sort;
            
            // Toggle sort direction
            if (currentSort.column === column) {
                if (currentSort.direction === 'asc') {
                    currentSort.direction = 'desc';
                } else if (currentSort.direction === 'desc') {
                    currentSort.direction = null;
                } else {
                    currentSort.direction = 'asc';
                }
            } else {
                currentSort.column = column;
                currentSort.direction = 'asc';
            }
            
            // Update UI
            headers.forEach(h => {
                h.classList.remove('sorted-asc', 'sorted-desc');
            });
            
            if (currentSort.direction) {
                header.classList.add(`sorted-${currentSort.direction}`);
            }
            
            // Sort data
            sortInvoices();
            renderInvoiceTable();
        });
    });
}

// Sort invoices
function sortInvoices() {
    if (!currentSort.direction) {
        filteredInvoices = [...invoices];
        applyFilters();
        return;
    }
    
    const sortKey = currentSort.column;
    const direction = currentSort.direction === 'asc' ? 1 : -1;
    
    filteredInvoices.sort((a, b) => {
        let valA = a[sortKey];
        let valB = b[sortKey];
        
        if (sortKey === 'amount') {
            valA = parseFloat(valA);
            valB = parseFloat(valB);
        }
        
        if (valA < valB) return -1 * direction;
        if (valA > valB) return 1 * direction;
        return 0;
    });
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInvoices').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    
    filteredInvoices = invoices.filter(invoice => {
        // Search filter
        const matchesSearch = !searchTerm || 
            invoice.customer.toLowerCase().includes(searchTerm) ||
            invoice.title.toLowerCase().includes(searchTerm) ||
            invoice.id.toLowerCase().includes(searchTerm);
        
        // Status filter
        const matchesStatus = !statusFilter || invoice.status === statusFilter;
        
        // Date filter
        let matchesDate = true;
        if (dateFilter) {
            const invoiceDate = new Date(invoice.date);
            const today = new Date();
            
            switch(dateFilter) {
                case 'today':
                    matchesDate = invoiceDate.toDateString() === today.toDateString();
                    break;
                case 'week':
                    const weekAgo = new Date(today.setDate(today.getDate() - 7));
                    matchesDate = invoiceDate >= weekAgo;
                    break;
                case 'month':
                    matchesDate = invoiceDate.getMonth() === new Date().getMonth() &&
                                  invoiceDate.getFullYear() === new Date().getFullYear();
                    break;
                case 'quarter':
                    const quarterAgo = new Date();
                    quarterAgo.setMonth(quarterAgo.getMonth() - 3);
                    matchesDate = invoiceDate >= quarterAgo;
                    break;
            }
        }
        
        return matchesSearch && matchesStatus && matchesDate;
    });
    
    currentPage = 1;
}

// Setup event listeners
function setupEventListeners() {
    // Search
    document.getElementById('searchInvoices').addEventListener('input', () => {
        applyFilters();
        renderInvoiceTable();
    });
    
    // Filters
    document.getElementById('statusFilter').addEventListener('change', () => {
        applyFilters();
        renderInvoiceTable();
    });
    
    document.getElementById('dateFilter').addEventListener('change', () => {
        applyFilters();
        renderInvoiceTable();
    });
    
    // Pagination
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderInvoiceTable();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderInvoiceTable();
        }
    });
    
    // Export button
    document.getElementById('exportBtn').addEventListener('click', exportInvoices);
    
    // Create invoice dropdown
    const createBtn = document.getElementById('createInvoiceBtn');
    const dropdown = createBtn.closest('.dropdown');
    
    createBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });
    
    document.addEventListener('click', () => {
        dropdown.classList.remove('open');
    });
    
    // Modal close buttons
    document.getElementById('closeViewModal').addEventListener('click', closeViewModal);
    document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal);
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDelete').addEventListener('click', confirmDelete);
}

// Setup action buttons
function setupActionButtons() {
    // View buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => viewInvoice(btn.dataset.id));
    });
    
    // Edit buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editInvoice(btn.dataset.id));
    });
    
    // Delete buttons
    document.querySelectorAll('.action-btn.delete').forEach(btn => {
        btn.addEventListener('click', () => showDeleteModal(btn.dataset.id));
    });
}

// View invoice
function viewInvoice(id) {
    const invoice = invoices.find(inv => inv.id === id);
    if (!invoice) return;
    
    const modal = document.getElementById('viewInvoiceModal');
    const content = document.getElementById('invoiceDetailContent');
    
    content.innerHTML = `
        <div class="invoice-detail">
            <div class="detail-row">
                <span class="detail-label">Invoice #</span>
                <span class="detail-value">${invoice.id}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Customer</span>
                <span class="detail-value">${invoice.customer}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Email</span>
                <span class="detail-value">${invoice.email}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Title</span>
                <span class="detail-value">${invoice.title}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Date</span>
                <span class="detail-value">${formatDate(invoice.date)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Status</span>
                <span class="detail-value">${getStatusBadge(invoice.status, invoice.overdueDays)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Amount</span>
                <span class="detail-value" style="font-size: 24px; font-weight: 600;">${formatCurrency(invoice.amount)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Viewed</span>
                <span class="detail-value">${invoice.viewed ? 'Yes' : 'No'}</span>
            </div>
        </div>
    `;
    
    modal.classList.add('open');
}

function closeViewModal() {
    document.getElementById('viewInvoiceModal').classList.remove('open');
}

// Edit invoice
function editInvoice(id) {
    // Redirect to edit page with invoice ID
    window.location.href = `./invoice-create.html?edit=${id}`;
}

// Delete invoice
let invoiceToDelete = null;

function showDeleteModal(id) {
    invoiceToDelete = id;
    document.getElementById('deleteModal').classList.add('open');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('open');
    invoiceToDelete = null;
}

function confirmDelete() {
    if (!invoiceToDelete) return;
    
    invoices = invoices.filter(inv => inv.id !== invoiceToDelete);
    localStorage.setItem('invoices', JSON.stringify(invoices));
    
    applyFilters();
    updateSummaryBar();
    renderInvoiceTable();
    closeDeleteModal();
}

// Export invoices
function exportInvoices() {
    const csvContent = [
        ['Date', 'Customer', 'Invoice #', 'Title', 'Status', 'Amount'].join(','),
        ...filteredInvoices.map(inv => [
            inv.date,
            `"${inv.customer}"`,
            inv.id,
            `"${inv.title}"`,
            inv.status,
            inv.amount
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoices_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}
