/* ========================================
   INVOICE CREATE FORM JAVASCRIPT
   ======================================== */

// Sample data
let customers = JSON.parse(localStorage.getItem('customers')) || [
    { id: 1, firstName: 'Sarah', lastName: 'Johnson', email: 'sarah@example.com', phone: '(555) 123-4567', company: 'Johnson Events' },
    { id: 2, firstName: 'Michael', lastName: 'Chen', email: 'michael@example.com', phone: '(555) 234-5678', company: 'Chen Corp' },
    { id: 3, firstName: 'Emily', lastName: 'Rodriguez', email: 'emily@example.com', phone: '(555) 345-6789', company: '' }
];

let lineItemTemplates = JSON.parse(localStorage.getItem('lineItemTemplates')) || [
    { id: 1, name: 'DJ Services (4 hours)', price: 800 },
    { id: 2, name: 'DJ Services (6 hours)', price: 1200 },
    { id: 3, name: 'Live Band (3 hours)', price: 2500 },
    { id: 4, name: 'Photo Booth (4 hours)', price: 600 },
    { id: 5, name: 'Marketing Model (per hour)', price: 75 },
    { id: 6, name: 'Wedding Package (Full)', price: 3500 },
    { id: 7, name: 'Sound System Rental', price: 400 },
    { id: 8, name: 'Lighting Package', price: 650 }
];

let lineItems = [];
let discount = 0;
let shipping = 0;
let taxRate = 0.0825; // 8.25% tax rate
let autoSaveInterval;
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || { role: 'admin' };

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    initInvoiceForm();
});

function initInvoiceForm() {
    generateInvoiceId();
    populateCustomerDropdown();
    setupEventListeners();
    setupAutoSave();
    addLineItem(); // Add first line item
    
    // Check for edit mode
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    if (editId) {
        loadInvoiceForEdit(editId);
    }
}

// Generate unique invoice ID
function generateInvoiceId() {
    const lastId = parseInt(localStorage.getItem('lastInvoiceId') || '1000');
    const newId = lastId + 1;
    document.getElementById('invoiceId').value = `INV-${newId.toString().padStart(6, '0')}`;
}

// Populate customer dropdown
function populateCustomerDropdown() {
    const select = document.getElementById('customer');
    select.innerHTML = '<option value="">Select customer</option>';
    
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = `${customer.firstName} ${customer.lastName}${customer.company ? ' - ' + customer.company : ''}`;
        select.appendChild(option);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Customer selection
    document.getElementById('customer').addEventListener('change', handleCustomerChange);
    
    // Create customer button
    document.getElementById('createCustomerBtn').addEventListener('click', openCustomerModal);
    
    // Customer modal
    document.getElementById('closeCustomerModal').addEventListener('click', closeCustomerModal);
    document.getElementById('cancelCustomerBtn').addEventListener('click', closeCustomerModal);
    document.getElementById('saveCustomerBtn').addEventListener('click', saveCustomer);
    
    // Line items
    document.getElementById('addItemBtn').addEventListener('click', addLineItem);
    document.getElementById('addDiscountBtn').addEventListener('click', addDiscount);
    document.getElementById('addShippingBtn').addEventListener('click', addShipping);
    
    // Schedule
    document.getElementById('sendDate').addEventListener('change', handleSendDateChange);
    document.getElementById('dueDate').addEventListener('change', handleDueDateChange);
    document.getElementById('depositDue').addEventListener('change', handleDepositChange);
    
    // Reminders toggle
    document.getElementById('remindersToggle').addEventListener('change', handleRemindersToggle);
    
    // Reminder delete buttons
    document.querySelectorAll('.reminder-delete').forEach(btn => {
        btn.addEventListener('click', deleteReminder);
    });
    
    // Logo upload
    document.getElementById('uploadLogoBtn').addEventListener('click', () => {
        document.getElementById('logoUpload').click();
    });
    document.getElementById('logoUpload').addEventListener('change', handleLogoUpload);
    document.getElementById('removeLogoBtn').addEventListener('click', removeLogo);
    
    // Form actions
    document.getElementById('previewBtn').addEventListener('click', previewInvoice);
    document.getElementById('saveQuoteBtn').addEventListener('click', saveAsQuote);
    document.getElementById('invoiceForm').addEventListener('submit', sendInvoice);
    
    // Close preview modal
    document.getElementById('closePreviewModal').addEventListener('click', closePreviewModal);
}

// Handle customer selection
function handleCustomerChange(e) {
    const customerId = e.target.value;
    const section = document.getElementById('customerDetailsSection');
    const content = document.getElementById('customerDetailsContent');
    
    if (!customerId) {
        section.style.display = 'none';
        return;
    }
    
    const customer = customers.find(c => c.id == customerId);
    if (!customer) return;
    
    content.innerHTML = `
        <div class="customer-info-display">
            <div class="info-row">
                <span class="info-label">Name:</span>
                <span class="info-value">${customer.firstName} ${customer.lastName}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">${customer.email}</span>
            </div>
            ${customer.phone ? `
            <div class="info-row">
                <span class="info-label">Phone:</span>
                <span class="info-value">${customer.phone}</span>
            </div>` : ''}
            ${customer.company ? `
            <div class="info-row">
                <span class="info-label">Company:</span>
                <span class="info-value">${customer.company}</span>
            </div>` : ''}
        </div>
    `;
    
    section.style.display = 'block';
}

// Customer Modal
function openCustomerModal() {
    document.getElementById('createCustomerModal').classList.add('open');
}

function closeCustomerModal() {
    document.getElementById('createCustomerModal').classList.remove('open');
    document.getElementById('customerForm').reset();
}

function saveCustomer() {
    const firstName = document.getElementById('custFirstName').value.trim();
    const lastName = document.getElementById('custLastName').value.trim();
    const email = document.getElementById('custEmail').value.trim();
    
    if (!firstName || !lastName || !email) {
        alert('Please fill in all required fields');
        return;
    }
    
    const newCustomer = {
        id: Date.now(),
        firstName,
        lastName,
        email,
        phone: document.getElementById('custPhone').value,
        company: document.getElementById('custCompany').value
    };
    
    customers.push(newCustomer);
    localStorage.setItem('customers', JSON.stringify(customers));
    
    populateCustomerDropdown();
    document.getElementById('customer').value = newCustomer.id;
    handleCustomerChange({ target: { value: newCustomer.id } });
    
    closeCustomerModal();
}

// Line Items
function addLineItem() {
    const container = document.getElementById('lineItemsContainer');
    const itemId = Date.now();
    
    const itemDiv = document.createElement('div');
    itemDiv.className = 'line-item';
    itemDiv.dataset.itemId = itemId;
    
    const templateOptions = lineItemTemplates.map(t => 
        `<option value="${t.id}" data-price="${t.price}">${t.name} - $${t.price}</option>`
    ).join('');
    
    itemDiv.innerHTML = `
        <div class="line-item-field">
            <label>Item</label>
            <select class="item-template" onchange="updateLineItemPrice(${itemId})">
                <option value="">Select item...</option>
                ${templateOptions}
            </select>
        </div>
        <div class="line-item-field">
            <label>Quantity</label>
            <input type="number" class="item-qty" value="1" min="1" onchange="calculateTotals()">
        </div>
        <div class="line-item-field">
            <label>Price</label>
            <input type="number" class="item-price" value="0" min="0" step="0.01" onchange="calculateTotals()">
        </div>
        <button type="button" class="line-item-remove" onclick="removeLineItem(${itemId})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
        </button>
    `;
    
    container.appendChild(itemDiv);
    calculateTotals();
}

function updateLineItemPrice(itemId) {
    const itemDiv = document.querySelector(`.line-item[data-item-id="${itemId}"]`);
    const templateSelect = itemDiv.querySelector('.item-template');
    const priceInput = itemDiv.querySelector('.item-price');
    
    const selectedOption = templateSelect.options[templateSelect.selectedIndex];
    const price = selectedOption.dataset.price || 0;
    
    priceInput.value = price;
    calculateTotals();
}

function removeLineItem(itemId) {
    const itemDiv = document.querySelector(`.line-item[data-item-id="${itemId}"]`);
    itemDiv.remove();
    calculateTotals();
}

function addDiscount() {
    const discountAmount = prompt('Enter discount amount:');
    if (discountAmount && !isNaN(discountAmount)) {
        discount = parseFloat(discountAmount);
        document.getElementById('discountRow').style.display = 'flex';
        calculateTotals();
    }
}

function addShipping() {
    const shippingAmount = prompt('Enter shipping/service charge:');
    if (shippingAmount && !isNaN(shippingAmount)) {
        shipping = parseFloat(shippingAmount);
        document.getElementById('shippingRow').style.display = 'flex';
        document.getElementById('addShippingBtn').style.display = 'none';
        calculateTotals();
    }
}

function calculateTotals() {
    let subtotal = 0;
    
    document.querySelectorAll('.line-item').forEach(item => {
        const qty = parseFloat(item.querySelector('.item-qty').value) || 0;
        const price = parseFloat(item.querySelector('.item-price').value) || 0;
        subtotal += qty * price;
    });
    
    const tax = subtotal * taxRate;
    const total = subtotal + tax - discount + shipping;
    
    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('tax').textContent = formatCurrency(tax);
    document.getElementById('discount').textContent = `-${formatCurrency(discount)}`;
    document.getElementById('shipping').textContent = formatCurrency(shipping);
    document.getElementById('total').textContent = formatCurrency(total);
}

// Schedule handlers
function handleSendDateChange(e) {
    const customDateInput = document.getElementById('customSendDate');
    if (e.target.value === 'custom') {
        customDateInput.classList.remove('hidden');
    } else {
        customDateInput.classList.add('hidden');
    }
}

function handleDueDateChange(e) {
    const customDateInput = document.getElementById('customDueDate');
    if (e.target.value === 'custom') {
        customDateInput.classList.remove('hidden');
    } else {
        customDateInput.classList.add('hidden');
    }
}

function handleDepositChange(e) {
    const options = document.getElementById('depositOptions');
    const checkmark = document.getElementById('depositCheckmark');
    
    if (e.target.value === 'none') {
        options.classList.add('hidden');
        checkmark.classList.remove('hidden');
    } else {
        options.classList.remove('hidden');
        checkmark.classList.add('hidden');
        
        if (e.target.value === '50') {
            const total = parseCurrency(document.getElementById('total').textContent);
            document.getElementById('depositAmount').value = (total * 0.5).toFixed(2);
        }
    }
}

// Reminders
function handleRemindersToggle(e) {
    const section = document.getElementById('remindersSection');
    if (e.target.checked) {
        section.style.display = 'block';
    } else {
        section.style.display = 'none';
    }
}

function deleteReminder(e) {
    const reminderId = e.currentTarget.dataset.reminder;
    const reminderItem = document.querySelector(`.reminder-item[data-reminder="${reminderId}"]`);
    reminderItem.remove();
}

// Logo upload
function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const preview = document.getElementById('logoPreview');
        const img = document.getElementById('logoPreviewImg');
        img.src = event.target.result;
        preview.style.display = 'inline-block';
    };
    reader.readAsDataURL(file);
}

function removeLogo() {
    document.getElementById('logoPreview').style.display = 'none';
    document.getElementById('logoPreviewImg').src = '';
    document.getElementById('logoUpload').value = '';
}

// Auto-save
function setupAutoSave() {
    autoSaveInterval = setInterval(() => {
        saveDraft();
    }, 30000); // Auto-save every 30 seconds
}

function saveDraft() {
    const formData = getFormData();
    localStorage.setItem('invoiceDraft', JSON.stringify(formData));
    
    const saveStatus = document.getElementById('saveStatus');
    saveStatus.textContent = 'Saving...';
    saveStatus.classList.add('saving');
    
    setTimeout(() => {
        saveStatus.textContent = 'All changes saved';
        saveStatus.classList.remove('saving');
    }, 500);
}

function getFormData() {
    return {
        customer: document.getElementById('customer').value,
        invoiceTitle: document.getElementById('invoiceTitle').value,
        serviceDate: document.getElementById('serviceDate').value,
        invoiceId: document.getElementById('invoiceId').value,
        message: document.getElementById('message').value,
        lineItems: getLineItemsData(),
        sendDate: document.getElementById('sendDate').value,
        dueDate: document.getElementById('dueDate').value,
        depositDue: document.getElementById('depositDue').value,
        shareMethod: document.querySelector('input[name="shareMethod"]:checked').value,
        remindersEnabled: document.getElementById('remindersToggle').checked
    };
}

function getLineItemsData() {
    const items = [];
    document.querySelectorAll('.line-item').forEach(item => {
        items.push({
            template: item.querySelector('.item-template').value,
            qty: item.querySelector('.item-qty').value,
            price: item.querySelector('.item-price').value
        });
    });
    return items;
}

// Preview
function previewInvoice() {
    const modal = document.getElementById('previewModal');
    const preview = document.getElementById('invoicePreview');
    
    const formData = getFormData();
    const customer = customers.find(c => c.id == formData.customer);
    
    preview.innerHTML = `
        <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-size: 32px; margin-bottom: 8px;">INVOICE</h1>
            <p style="color: #666;">${formData.invoiceId}</p>
        </div>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 40px;">
            <div>
                <h3 style="margin-bottom: 8px;">From:</h3>
                <p><strong>Forty Five Collective</strong></p>
                <p>Full-Service Entertainment Agency</p>
            </div>
            <div style="text-align: right;">
                <h3 style="margin-bottom: 8px;">To:</h3>
                <p><strong>${customer ? `${customer.firstName} ${customer.lastName}` : 'Customer Name'}</strong></p>
                ${customer && customer.company ? `<p>${customer.company}</p>` : ''}
                ${customer ? `<p>${customer.email}</p>` : ''}
            </div>
        </div>
        
        <div style="margin-bottom: 30px;">
            <p><strong>Invoice Title:</strong> ${formData.invoiceTitle || 'N/A'}</p>
            <p><strong>Service Date:</strong> ${formData.serviceDate || 'N/A'}</p>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
            <thead>
                <tr style="background: #f5f5f5;">
                    <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Item</th>
                    <th style="padding: 12px; text-align: center; border-bottom: 2px solid #ddd;">Qty</th>
                    <th style="padding: 12px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
                    <th style="padding: 12px; text-align: right; border-bottom: 2px solid #ddd;">Total</th>
                </tr>
            </thead>
            <tbody>
                ${getLineItemsData().map(item => {
                    const template = lineItemTemplates.find(t => t.id == item.template);
                    const total = (parseFloat(item.qty) || 0) * (parseFloat(item.price) || 0);
                    return `
                        <tr>
                            <td style="padding: 12px; border-bottom: 1px solid #eee;">${template ? template.name : 'Custom Item'}</td>
                            <td style="padding: 12px; text-align: center; border-bottom: 1px solid #eee;">${item.qty}</td>
                            <td style="padding: 12px; text-align: right; border-bottom: 1px solid #eee;">$${item.price}</td>
                            <td style="padding: 12px; text-align: right; border-bottom: 1px solid #eee;">$${total.toFixed(2)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
        
        <div style="text-align: right; border-top: 2px solid #ddd; padding-top: 20px;">
            <p><strong>Subtotal:</strong> ${document.getElementById('subtotal').textContent}</p>
            <p><strong>Tax:</strong> ${document.getElementById('tax').textContent}</p>
            ${discount > 0 ? `<p><strong>Discount:</strong> -${formatCurrency(discount)}</p>` : ''}
            ${shipping > 0 ? `<p><strong>Shipping/Service:</strong> ${formatCurrency(shipping)}</p>` : ''}
            <p style="font-size: 24px; margin-top: 10px;"><strong>Total: ${document.getElementById('total').textContent}</strong></p>
        </div>
        
        ${formData.message ? `
        <div style="margin-top: 40px; padding: 20px; background: #f9f9f9; border-radius: 8px;">
            <p><strong>Message:</strong></p>
            <p>${formData.message}</p>
        </div>
        ` : ''}
    `;
    
    modal.classList.add('open');
}

function closePreviewModal() {
    document.getElementById('previewModal').classList.remove('open');
}

// Save as Quote
function saveAsQuote() {
    const formData = getFormData();
    formData.status = 'quote';
    formData.createdAt = new Date().toISOString();
    
    const quotes = JSON.parse(localStorage.getItem('quotes')) || [];
    quotes.push(formData);
    localStorage.setItem('quotes', JSON.stringify(quotes));
    
    alert('Quote saved successfully!');
    window.location.href = './invoices.html';
}

// Send Invoice
function sendInvoice(e) {
    e.preventDefault();
    
    const customerId = document.getElementById('customer').value;
    if (!customerId) {
        alert('Please select a customer');
        return;
    }
    
    const invoiceTitle = document.getElementById('invoiceTitle').value;
    if (!invoiceTitle) {
        alert('Please enter an invoice title');
        return;
    }
    
    const formData = getFormData();
    const customer = customers.find(c => c.id == customerId);
    
    const invoice = {
        id: formData.invoiceId,
        date: new Date().toISOString().split('T')[0],
        customer: `${customer.firstName} ${customer.lastName}`,
        email: customer.email,
        title: invoiceTitle,
        status: 'pending',
        amount: parseCurrency(document.getElementById('total').textContent),
        viewed: false,
        overdueDays: 0,
        ...formData
    };
    
    // Save to invoices
    const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    invoices.push(invoice);
    localStorage.setItem('invoices', JSON.stringify(invoices));
    
    // Update last invoice ID
    const currentId = parseInt(formData.invoiceId.split('-')[1]);
    localStorage.setItem('lastInvoiceId', currentId.toString());
    
    // Clear draft
    localStorage.removeItem('invoiceDraft');
    
    alert('Invoice sent successfully!');
    window.location.href = './invoices.html';
}

// Load invoice for edit
function loadInvoiceForEdit(invoiceId) {
    const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    const invoice = invoices.find(inv => inv.id === invoiceId);
    
    if (!invoice) return;
    
    // Populate form
    document.getElementById('customer').value = invoice.customer;
    document.getElementById('invoiceTitle').value = invoice.title;
    document.getElementById('serviceDate').value = invoice.serviceDate || '';
    document.getElementById('invoiceId').value = invoice.id;
    document.getElementById('message').value = invoice.message || '';
    
    // Trigger customer change
    handleCustomerChange({ target: { value: invoice.customer } });
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function parseCurrency(currencyString) {
    return parseFloat(currencyString.replace(/[$,]/g, '')) || 0;
}
