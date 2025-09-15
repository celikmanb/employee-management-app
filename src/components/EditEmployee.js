import { LitElement, html, css } from 'lit';
import { connect } from 'pwa-helpers/connect-mixin.js';
import { store } from '../store/employeeStore.js';
import { updateEmployee, getEmployees, getEmployeeById, setCurrentEmployee, clearCurrentEmployee, getCurrentEmployee } from '../store/employeeStore.js';
import { Employee, DEPARTMENTS, POSITIONS } from '../models/Employee.js';
import { t, addLanguageChangeListener } from '../utils/localization.js';
import { Router } from '@vaadin/router';

export class EditEmployeeComponent extends connect(store)(LitElement) {
  static get properties() {
    return {
      employee: { type: Object },
      originalEmployee: { type: Object },
      errors: { type: Object },
      isSubmitting: { type: Boolean },
      employees: { type: Array },
      employeeId: { type: String },
      isLoading: { type: Boolean }
    };
  }

  constructor() {
    super();
    this.employee = null;
    this.originalEmployee = null;
    this.errors = {};
    this.isSubmitting = false;
    this.employees = [];
    this.employeeId = '';
    this.isLoading = true;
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
    const currentEmployee = getCurrentEmployee(state);
    if (currentEmployee && !this.employee) {
      this.employee = new Employee(currentEmployee);
      this.originalEmployee = new Employee(currentEmployee);
      this.isLoading = false;
    } else if (this.employeeId && this.employees.length > 0 && !this.employee) {
      this.loadEmployee();
    }
  }

  firstUpdated() {
    this.employeeId = window.location.pathname.split('/').pop();
    this.loadEmployee();
  }

  loadEmployee() {
    if (this.employeeId && this.employees.length > 0 && !this.employee) {
      const foundEmployee = this.employees.find(emp => emp.id === this.employeeId);

      if (foundEmployee) {
        this.employee = new Employee(foundEmployee);
        this.originalEmployee = new Employee(foundEmployee);
      } else {
        this.dispatchEvent(new CustomEvent('navigate', {
          detail: { path: '/' },
          bubbles: true,
          composed: true
        }));
      }
      this.isLoading = false;
    }
  }

  handleInputChange(field, event) {
    if (this.employee) {
      this.employee[field] = event.target.value;
      this.clearError(field);
      this.requestUpdate();
    }
  }

  handleSubmit(event) {
    event.preventDefault();

    if (this.validateForm()) {
      this.isSubmitting = true;
      const emailExists = this.employees.some(emp =>
        emp.email.toLowerCase() === this.employee.email.toLowerCase() &&
        emp.id !== this.employee.id
      );

      if (emailExists) {
        this.setError('email', 'Email already exists');
        this.isSubmitting = false;
        return;
      }
      store.dispatch(updateEmployee(this.employee.toJSON()));
      store.dispatch(clearCurrentEmployee());

      Router.go('/');
    }
  }

  handleCancel() {
    store.dispatch(clearCurrentEmployee());
    Router.go('/');
  }

  validateForm() {
    if (!this.employee) return false;

    const validationErrors = this.employee.validate();
    const errors = {};

    validationErrors.forEach(field => {
      switch (field) {
        case 'firstName':
        case 'lastName':
          errors[field] = t('required');
          break;
        case 'email':
          errors[field] = t('invalidEmail');
          break;
        case 'phone':
          errors[field] = t('invalidPhone');
          break;
        case 'dateOfEmployment':
        case 'dateOfBirth':
          errors[field] = t('invalidDate');
          break;
        case 'department':
        case 'position':
          errors[field] = t('required');
          break;
        default:
          errors[field] = t('required');
      }
    });

    this.errors = errors;
    this.requestUpdate();

    return Object.keys(errors).length === 0;
  }

  setError(field, message) {
    this.errors = { ...this.errors, [field]: message };
    this.requestUpdate();
  }

  clearError(field) {
    if (this.errors[field]) {
      delete this.errors[field];
      this.errors = { ...this.errors };
      this.requestUpdate();
    }
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }

      .container {
        max-width: 1100px;
        margin: 10px auto;
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        overflow: hidden;
      }

      .header {
        color: rgb(255, 102, 0);;
        padding: 2rem;
      }

      .title {
        font-size: 2rem;
        font-weight: 600;
        margin: 0;
      }

      .subtitle {
        font-size: 1rem;
        margin: 0.5rem 0 0 0;
        opacity: 0.9;
        color: #333;
      }

      .form-container {
        padding: 2rem;
      }

      .loading {
        text-align: center;
        padding: 4rem 2rem;
        color: #666;
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
      }

      .form-group {
        display: flex;
        flex-direction: column;
      }

      .form-group.full-width {
        grid-column: 1 / -1;
      }

      .label {
        font-weight: 600;
        color: #333;
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
      }

      .input {
        padding: 0.75rem;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        font-size: 1rem;
        transition: border-color 0.2s, box-shadow 0.2s;
      }

      .input:focus {
        outline: none;
        border-color: #ff6600;
        box-shadow: 0 0 0 3px rgba(255, 102, 0, 0.1);
      }

      .input.error {
        border-color: #dc3545;
      }

      .select {
        appearance: none;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
        background-position: right 0.5rem center;
        background-repeat: no-repeat;
        background-size: 1.5em 1.5em;
        padding-right: 2.5rem;
      }

      .error-message {
        color: #dc3545;
        font-size: 0.875rem;
        margin-top: 0.25rem;
      }

      .date-input-container {
        position: relative;
        display: flex;
        flex-direction: column;
      }

      .date-input-container .input {
        width: 100%;
        box-sizing: border-box;
      }

      .calendar-icon {
        position: absolute;
        right: 0.75rem;
        top: 50%;
        transform: translateY(-50%);
        color: #666;
        pointer-events: none;
        width: 16px;
        height: 16px;
      }

      .actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        padding-top: 1rem;
        border-top: 1px solid #e0e0e0;
      }

      .btn {
        padding: 0.75rem 2rem;
        border: none;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .btn-save {
        background: #ff6600;
        color: white;
      }

      .btn-save:hover:not(:disabled) {
        background: #e55a00;
        transform: translateY(-1px);
      }

      .btn-cancel {
        background: white;
        color: #666;
        border: 2px solid #e0e0e0;
      }

      .btn-cancel:hover {
        background: #f5f5f5;
        border-color: #ccc;
      }

      @media (max-width: 768px) {
        .form-grid {
          grid-template-columns: 1fr;
        }

        .header {
          padding: 1.5rem 1rem;
        }

        .form-container {
          padding: 1.5rem 1rem;
        }

        .actions {
          flex-direction: column;
        }

        .btn {
          justify-content: center;
        }
      }
    `;
  }

  render() {
    if (this.isLoading) {
      return html`
        <div class="container">
          <div class="loading">
            <p>Loading employee data...</p>
          </div>
        </div>
      `;
    }

    if (!this.employee) {
      return html`
        <div class="container">
          <div class="loading">
            <p>${t('employeeNotFound')}</p>
          </div>
        </div>
      `;
    }

    return html`
      <div class="container">
        <div class="header">
          <h1 class="title">${t('editEmployee')}</h1>
          <p class="subtitle">${t('editingEmployee', { name: this.employee.fullName })}</p>
        </div>
        
        <div class="form-container">
          <form @submit="${this.handleSubmit}">
            <div class="form-grid">
              <div class="form-group">
                <label class="label" for="firstName">${t('firstName')}</label>
                <input
                  id="firstName"
                  class="input ${this.errors.firstName ? 'error' : ''}"
                  type="text"
                  .value="${this.employee.firstName}"
                  @input="${(e) => this.handleInputChange('firstName', e)}"
                  required
                />
                ${this.errors.firstName ? html`<div class="error-message">${this.errors.firstName}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="lastName">${t('lastName')}</label>
                <input
                  id="lastName"
                  class="input ${this.errors.lastName ? 'error' : ''}"
                  type="text"
                  .value="${this.employee.lastName}"
                  @input="${(e) => this.handleInputChange('lastName', e)}"
                  required
                />
                ${this.errors.lastName ? html`<div class="error-message">${this.errors.lastName}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="dateOfEmployment">${t('dateOfEmployment')}</label>
                <div class="date-input-container">
                  <input
                    id="dateOfEmployment"
                    class="input ${this.errors.dateOfEmployment ? 'error' : ''}"
                    type="date"
                    .value="${this.employee.dateOfEmployment}"
                    @input="${(e) => this.handleInputChange('dateOfEmployment', e)}"
                    required
                  />
                </div>
                ${this.errors.dateOfEmployment ? html`<div class="error-message">${this.errors.dateOfEmployment}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="dateOfBirth">${t('dateOfBirth')}</label>
                <div class="date-input-container">
                  <input
                    id="dateOfBirth"
                    class="input ${this.errors.dateOfBirth ? 'error' : ''}"
                    type="date"
                    .value="${this.employee.dateOfBirth}"
                    @input="${(e) => this.handleInputChange('dateOfBirth', e)}"
                    required
                  />
                </div>
                ${this.errors.dateOfBirth ? html`<div class="error-message">${this.errors.dateOfBirth}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="phone">${t('phone')}</label>
                <input
                  id="phone"
                  class="input ${this.errors.phone ? 'error' : ''}"
                  type="tel"
                  .value="${this.employee.phone}"
                  @input="${(e) => this.handleInputChange('phone', e)}"
                  placeholder="+(90) 532 123 45 67"
                  required
                />
                ${this.errors.phone ? html`<div class="error-message">${this.errors.phone}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="email">${t('email')}</label>
                <input
                  id="email"
                  class="input ${this.errors.email ? 'error' : ''}"
                  type="email"
                  .value="${this.employee.email}"
                  @input="${(e) => this.handleInputChange('email', e)}"
                  required
                />
                ${this.errors.email ? html`<div class="error-message">${this.errors.email}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="department">${t('department')}</label>
                <select
                  id="department"
                  class="input select ${this.errors.department ? 'error' : ''}"
                  .value="${this.employee.department}"
                  @change="${(e) => this.handleInputChange('department', e)}"
                  required
                >
                  <option value="">${t('pleaseSelect')}</option>
                  ${DEPARTMENTS.map(dept => html`
                    <option value="${dept}">${dept}</option>
                  `)}
                </select>
                ${this.errors.department ? html`<div class="error-message">${this.errors.department}</div>` : ''}
              </div>

              <div class="form-group">
                <label class="label" for="position">${t('position')}</label>
                <select
                  id="position"
                  class="input select ${this.errors.position ? 'error' : ''}"
                  .value="${this.employee.position}"
                  @change="${(e) => this.handleInputChange('position', e)}"
                  required
                >
                  <option value="">${t('pleaseSelect')}</option>
                  ${POSITIONS.map(pos => html`
                    <option value="${pos}">${pos}</option>
                  `)}
                </select>
                ${this.errors.position ? html`<div class="error-message">${this.errors.position}</div>` : ''}
              </div>
            </div>

            <div class="actions">
              <button type="submit" class="btn btn-save" ?disabled="${this.isSubmitting}">
                ${this.isSubmitting ? 'Saving...' : t('save')}
              </button>  
              <button type="button" class="btn btn-cancel" @click="${this.handleCancel}">
                ${t('cancel')}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }
}

customElements.define('edit-employee', EditEmployeeComponent);
