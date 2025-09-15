import { LitElement, html, css } from 'lit';
import { connect } from 'pwa-helpers/connect-mixin.js';
import { store } from '../store/employeeStore.js';
import { Router } from '@vaadin/router';
import { getEmployees, deleteEmployee, setCurrentEmployee } from '../store/employeeStore.js';
import { t, formatDate, addLanguageChangeListener } from '../utils/localization.js';

export class EmployeeListComponent extends connect(store)(LitElement) {
  static get properties() {
    return {
      employees: { type: Array },
      filteredEmployees: { type: Array },
      searchTerm: { type: String },
      currentPage: { type: Number },
      itemsPerPage: { type: Number },
      viewMode: { type: String }, // table, grid
      showDeleteDialog: { type: Boolean },
      employeeToDelete: { type: Object }
    };
  }

  constructor() {
    super();
    this.employees = [];
    this.filteredEmployees = [];
    this.searchTerm = '';
    this.currentPage = 1;
    this.itemsPerPage = 10;
    this.viewMode = 'table';
    this.showDeleteDialog = false;
    this.employeeToDelete = null;
    this.unsubscribeLanguage = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.unsubscribeLanguage = addLanguageChangeListener(() => {
      this.requestUpdate();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.unsubscribeLanguage) {
      this.unsubscribeLanguage();
    }
  }

  stateChanged(state) {
    this.employees = getEmployees(state);
    this.filterEmployees();
  }

  filterEmployees() {
    if (!this.searchTerm.trim()) {
      this.filteredEmployees = [...this.employees];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredEmployees = this.employees.filter(emp =>
        emp.firstName.toLowerCase().includes(term) ||
        emp.lastName.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term) ||
        emp.department.toLowerCase().includes(term) ||
        emp.position.toLowerCase().includes(term)
      );
    }
    this.currentPage = 1;
  }

  handleSearch(event) {
    this.searchTerm = event.target.value;
    this.filterEmployees();
  }

  handleEdit(employee) {
    store.dispatch(setCurrentEmployee(employee));
    Router.go(`/edit/${employee.id}`);
  }

  handleDelete(employee) {
    this.employeeToDelete = employee;
    this.showDeleteDialog = true;
  }

  confirmDelete() {
    if (this.employeeToDelete) {
      store.dispatch(deleteEmployee(this.employeeToDelete.id));
      this.showDeleteDialog = false;
      this.employeeToDelete = null;
    }
  }

  cancelDelete() {
    this.showDeleteDialog = false;
    this.employeeToDelete = null;
  }

  toggleViewMode(mode = null) {
    if (mode) {
      this.viewMode = mode;
    } else {
      this.viewMode = this.viewMode === 'table' ? 'grid' : 'table';
    }

    if (this.viewMode === 'grid') {
      this.itemsPerPage = 4;
    } else {
      this.itemsPerPage = 10;
    }
    this.currentPage = 1;
  }

  get paginatedEmployees() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredEmployees.slice(startIndex, endIndex);
  }

  get totalPages() {
    return Math.ceil(this.filteredEmployees.length / this.itemsPerPage);
  }

  handlePageChange(page) {
    this.currentPage = page;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        min-height: 100vh;
        background-color: #f8f9fa;
      }

      .page-container {
        max-width: 1400px;
        margin: 0 auto;
        padding: 2rem;
        min-height: calc(100vh - 4rem);
      }

      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        border-radius: 12px;
      }

      .header-left {
        display: flex;
        align-items: center;
      }

      .logo-section {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .ing-logo {
        width: 50px;
        height: 50px;
        background: linear-gradient(135deg, #ff6600 0%, #ff8533 100%);
        color: white;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 1.2rem;
        box-shadow: 0 4px 12px rgba(255, 102, 0, 0.3);
      }

      .page-title {
        font-size: 2rem;
        font-weight: 700;
        color: rgb(255, 102, 0);
        margin: 0;
        letter-spacing: -0.5px;
      }

      .header-right {
        display: flex;
        align-items: center;
        gap: 1.5rem;
      }

      .search-container {
        position: relative;
      }

      .search-input {
        padding: 0.75rem 1rem;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        font-size: 1rem;
        width: 300px;
        transition: all 0.2s;
        background: #f8f9fa;
      }

      .search-input:focus {
        outline: none;
        border-color: #ff6600;
        background: white;
        box-shadow: 0 0 0 3px rgba(255, 102, 0, 0.1);
      }

      .search-input::placeholder {
        color: #666;
        font-weight: 500;
      }

      .view-controls {
        display: flex;
        background: white;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
      }

      .view-button {
        padding: 0.75rem;
        border: none;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #666;
      }

      .view-button.active {
        background: #ff6600;
        color: white;
      }

      .view-button:hover:not(.active) {
        background: #f5f5f5;
        color: #333;
      }

      .content-area {
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        overflow: hidden;
      }

      .table-container {
        background: white;
        overflow: hidden;
      }

      .table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.9rem;
      }

      .table th,
      .table td {
        padding: 1rem 0.75rem;
        text-align: left;
        border-bottom: 1px solid #f0f0f0;
        vertical-align: middle;
      }

      .table th {
        background: #f8f9fa;
        font-weight: 600;
        color: #555;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        position: sticky;
        top: 0;
        z-index: 10;
      }

      .table tbody tr {
        transition: background-color 0.2s;
      }

      .table tbody tr:hover {
        background: #f8f9fa;
      }

      .table tbody tr:last-child td {
        border-bottom: none;
      }

      .action-buttons {
        display: flex;
        gap: 0.5rem;
        justify-content: center;
      }

      .btn {
        padding: 0.5rem;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.875rem;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 40px;
        height: 40px;
      }

      .btn-edit {
        background: transparent;
        color: #ff6600;
        border: none;
        border-radius: 4px;
        padding: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .btn-edit:hover {
        background: rgba(255, 102, 0, 0.1);
        color: #e55a00;
        transform: translateY(-1px);
      }

      .btn-delete {
        background: transparent;
        color: #ff6600;
        border: none;
        border-radius: 4px;
        padding: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .btn-delete:hover {
        background: rgba(255, 102, 0, 0.1);
        color: #e55a00;
        transform: translateY(-1px);
      }

      .grid-container .btn-edit {
        background: #8b5cf6;
        color: white;
        border: none;
        border-radius: 6px;
        padding: 8px 12px;
        font-size: 14px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s ease;
        min-width: 80px;
        justify-content: center;
      }

      .grid-container .btn-edit:hover {
        background: #7c3aed;
        transform: translateY(-1px);
      }

      .grid-container .btn-delete {
        background: #ff6600;
        color: white;
        border: none;
        border-radius: 6px;
        padding: 8px 12px;
        font-size: 14px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s ease;
        min-width: 80px;
        justify-content: center;
      }

      .grid-container .btn-delete:hover {
        background: #e55a00;
        transform: translateY(-1px);
      }

      .grid-container {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        padding: 2rem;
        max-width: 1200px;
        margin: 0 auto;
      }

      .employee-card {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        transition: transform 0.2s, box-shadow 0.2s;
        border: 1px solid #e9ecef;
      }

      .employee-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e9ecef;
      }

      .employee-name {
        font-size: 1.25rem;
        font-weight: 600;
        color: #333;
        margin: 0;
      }

      .card-actions {
        display: flex;
        gap: 0.75rem;
      }

      .card-content {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .field {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
        border-bottom: 1px solid #f8f9fa;
      }

      .field:last-child {
        border-bottom: none;
      }

      .field-label {
        font-size: 0.875rem;
        color: #666;
        font-weight: 500;
        flex: 0 0 auto;
        margin-right: 1rem;
      }

      .field-value {
        font-size: 0.95rem;
        color: #333;
        font-weight: 400;
        text-align: right;
        flex: 1;
      }

      .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 0.5rem;
        margin-top: 2rem;
        padding: 1rem;
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }

      .page-button {
        padding: 0.75rem 1rem;
        border: 2px solid #e0e0e0;
        background: white;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
        font-weight: 500;
        min-width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .page-button:hover:not(:disabled) {
        background: #f5f5f5;
        border-color: #ccc;
        transform: translateY(-1px);
      }

      .page-button.active {
        background: #ff6600;
        color: white;
        border-color: #ff6600;
        box-shadow: 0 2px 8px rgba(255, 102, 0, 0.3);
      }

      .page-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
      }

      .dialog-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .dialog {
        background: white;
        border-radius: 12px;
        padding: 2rem;
        max-width: 400px;
        width: 90%;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      }

      .dialog-title {
        font-size: 1.25rem;
        font-weight: 600;
        margin: 0 0 1rem 0;
        color: #333;
      }

      .dialog-message {
        color: #666;
        margin-bottom: 2rem;
        line-height: 1.5;
      }

      .dialog-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
      }

      .btn-cancel {
        background: white;
        color: #666;
        border: 1px solid #e0e0e0;
      }

      .btn-cancel:hover {
        background: #f5f5f5;
      }

      .btn-proceed {
        background: #ff6600;
        color: white;
      }

      .btn-proceed:hover {
        background: #e55a00;
      }

      @media (max-width: 1200px) {
        .page-container {
          padding: 1rem;
        }
        
        .search-input {
          width: 250px;
        }
      }

      @media (max-width: 768px) {
        .page-container {
          padding: 0.5rem;
        }
        
        .page-header {
          flex-direction: column;
          align-items: stretch;
          gap: 1rem;
          padding: 1rem;
        }

        .header-right {
          justify-content: space-between;
        }

        .search-input {
          width: 100%;
          max-width: 300px;
        }

        .table-container {
          overflow-x: auto;
        }

        .grid-container {
          grid-template-columns: 1fr;
          padding: 1rem;
        }

        .card-content {
          grid-template-columns: 1fr;
        }
        
        .page-title {
          font-size: 1.5rem;
        }
        
        .ing-logo {
          width: 40px;
          height: 40px;
          font-size: 1rem;
        }
      }
    `;
  }

  render() {
    return html`
      <div class="page-container">
        <div class="page-header">
          <div class="header-left">
            <div class="logo-section">
              <h1 class="page-title">${t('employeeList')}</h1>
            </div>
          </div>
          <div class="header-right">
            <div class="search-container">
              <input
                class="search-input"
                type="text"
                placeholder="Q ${t('search')}"
                .value="${this.searchTerm}"
                @input="${this.handleSearch}"
              />
            </div>
            <div class="view-controls">
              <button
                class="view-button ${this.viewMode === 'table' ? 'active' : ''}"
                @click="${() => this.toggleViewMode('table')}"
                title="Table View"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 3v18h18V3H3zm16 16H5V5h14v14zM7 7h4v4H7V7zm6 0h4v4h-4V7zM7 13h4v4H7v-4zm6 0h4v4h-4v-4z"/>
                </svg>
              </button>
              <button
                class="view-button ${this.viewMode === 'grid' ? 'active' : ''}"
                @click="${() => this.toggleViewMode('grid')}"
                title="Grid View"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div class="content-area">
          ${this.viewMode === 'table' ? this.renderTableView() : this.renderGridView()}
        </div>

        ${this.totalPages > 1 ? this.renderPagination() : ''}

        ${this.showDeleteDialog ? this.renderDeleteDialog() : ''}
      </div>
    `;
  }

  renderTableView() {
    return html`
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>${t('firstName')}</th>
              <th>${t('lastName')}</th>
              <th>${t('dateOfEmployment')}</th>
              <th>${t('dateOfBirth')}</th>
              <th>${t('phone')}</th>
              <th>${t('email')}</th>
              <th>${t('department')}</th>
              <th>${t('position')}</th>
              <th>${t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            ${this.paginatedEmployees.map(employee => html`
              <tr>
                <td>${employee.firstName}</td>
                <td>${employee.lastName}</td>
                <td>${formatDate(employee.dateOfEmployment)}</td>
                <td>${formatDate(employee.dateOfBirth)}</td>
                <td>${employee.phone}</td>
                <td>${employee.email}</td>
                <td>${employee.department}</td>
                <td>${employee.position}</td>
                <td>
                  <div class="action-buttons">
                    <button class="btn btn-edit" @click="${() => this.handleEdit(employee)}" title="${t('edit')}">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                      </svg>
                    </button>
                    <button class="btn btn-delete" @click="${() => this.handleDelete(employee)}" title="${t('delete')}">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `)}
          </tbody>
        </table>
      </div>
    `;
  }

  renderGridView() {
    return html`
      <div class="grid-container">
        ${this.paginatedEmployees.map(employee => html`
          <div class="employee-card">
            <div class="card-header">
              <h3 class="employee-name">${employee.firstName} ${employee.lastName}</h3>
              <div class="card-actions">
                <button class="btn btn-edit" @click="${() => this.handleEdit(employee)}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                  </svg>
                  ${t('edit')}
                </button>
                <button class="btn btn-delete" @click="${() => this.handleDelete(employee)}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                  </svg>
                  ${t('delete')}
                </button>
              </div>
            </div>
            <div class="card-content">
              <div class="field">
                <span class="field-label">${t('dateOfEmployment')}</span>
                <span class="field-value">${formatDate(employee.dateOfEmployment)}</span>
              </div>
              <div class="field">
                <span class="field-label">${t('dateOfBirth')}</span>
                <span class="field-value">${formatDate(employee.dateOfBirth)}</span>
              </div>
              <div class="field">
                <span class="field-label">${t('phone')}</span>
                <span class="field-value">${employee.phone}</span>
              </div>
              <div class="field">
                <span class="field-label">${t('email')}</span>
                <span class="field-value">${employee.email}</span>
              </div>
              <div class="field">
                <span class="field-label">${t('department')}</span>
                <span class="field-value">${employee.department}</span>
              </div>
              <div class="field">
                <span class="field-label">${t('position')}</span>
                <span class="field-value">${employee.position}</span>
              </div>
            </div>
          </div>
        `)}
      </div>
    `;
  }

  renderPagination() {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return html`
      <div class="pagination">
        <button
          class="page-button"
          ?disabled="${this.currentPage === 1}"
          @click="${() => this.handlePageChange(this.currentPage - 1)}"
        >
          &lt;
        </button>
        
        ${startPage > 1 ? html`
          <button class="page-button" @click="${() => this.handlePageChange(1)}">1</button>
          ${startPage > 2 ? html`<span>...</span>` : ''}
        ` : ''}

        ${pages.map(page => html`
          <button
            class="page-button ${page === this.currentPage ? 'active' : ''}"
            @click="${() => this.handlePageChange(page)}"
          >
            ${page}
          </button>
        `)}

        ${endPage < this.totalPages ? html`
          ${endPage < this.totalPages - 1 ? html`<span>...</span>` : ''}
          <button class="page-button" @click="${() => this.handlePageChange(this.totalPages)}">${this.totalPages}</button>
        ` : ''}

        <button
          class="page-button"
          ?disabled="${this.currentPage === this.totalPages}"
          @click="${() => this.handlePageChange(this.currentPage + 1)}"
        >
          &gt;
        </button>
      </div>
    `;
  }

  renderDeleteDialog() {
    if (!this.employeeToDelete) return '';

    return html`
      <div class="dialog-overlay" @click="${this.cancelDelete}">
        <div class="dialog" @click="${e => e.stopPropagation()}">
          <h3 class="dialog-title">${t('areYouSure')}</h3>
          <p class="dialog-message">
            ${t('deleteConfirmation', { name: `${this.employeeToDelete.firstName} ${this.employeeToDelete.lastName}` })}
          </p>
          <div class="dialog-actions">
            <button class="btn btn-cancel" @click="${this.cancelDelete}">
              ${t('cancel')}
            </button>
            <button class="btn btn-proceed" @click="${this.confirmDelete}">
              ${t('proceed')}
            </button>
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('employee-list', EmployeeListComponent);
