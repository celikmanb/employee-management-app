import { createStore } from 'redux';

export const ActionTypes = {
  ADD_EMPLOYEE: 'ADD_EMPLOYEE',
  UPDATE_EMPLOYEE: 'UPDATE_EMPLOYEE',
  DELETE_EMPLOYEE: 'DELETE_EMPLOYEE',
  LOAD_EMPLOYEES: 'LOAD_EMPLOYEES',
  SET_CURRENT_EMPLOYEE: 'SET_CURRENT_EMPLOYEE',
  CLEAR_CURRENT_EMPLOYEE: 'CLEAR_CURRENT_EMPLOYEE'
};

const initialState = {
  employees: [],
  currentEmployee: null,
  loading: false,
  error: null
};

// Mock data
const sampleEmployees = [
  {
    id: '1',
    firstName: 'Ahmet',
    lastName: 'Sourtimes',
    dateOfEmployment: '2022-09-23',
    dateOfBirth: '1990-06-21',
    phone: '+(90) 532 123 45 67',
    email: 'ahmet@sourtimes.org',
    department: 'Analytics',
    position: 'Junior'
  },
  {
    id: '2',
    firstName: 'Mehmet',
    lastName: 'Demir',
    dateOfEmployment: '2021-03-15',
    dateOfBirth: '1985-12-10',
    phone: '+(90) 532 987 65 43',
    email: 'mehmet.demir@company.com',
    department: 'Tech',
    position: 'Senior'
  },
  {
    id: '3',
    firstName: 'Ayşe',
    lastName: 'Yılmaz',
    dateOfEmployment: '2023-01-10',
    dateOfBirth: '1992-08-05',
    phone: '+(90) 532 555 12 34',
    email: 'ayse.yilmaz@company.com',
    department: 'Analytics',
    position: 'Medior'
  },
  {
    id: '4',
    firstName: 'Fatma',
    lastName: 'Kaya',
    dateOfEmployment: '2023-05-20',
    dateOfBirth: '1988-03-15',
    phone: '+(90) 532 444 33 22',
    email: 'fatma.kaya@company.com',
    department: 'Tech',
    position: 'Junior'
  },
  {
    id: '5',
    firstName: 'Ali',
    lastName: 'Özkan',
    dateOfEmployment: '2022-11-08',
    dateOfBirth: '1991-07-22',
    phone: '+(90) 532 777 88 99',
    email: 'ali.ozkan@company.com',
    department: 'Analytics',
    position: 'Senior'
  },
  {
    id: '6',
    firstName: 'Zeynep',
    lastName: 'Arslan',
    dateOfEmployment: '2023-02-14',
    dateOfBirth: '1993-12-03',
    phone: '+(90) 532 666 55 44',
    email: 'zeynep.arslan@company.com',
    department: 'Tech',
    position: 'Medior'
  },
  {
    id: '7',
    firstName: 'Emre',
    lastName: 'Çelik',
    dateOfEmployment: '2021-08-30',
    dateOfBirth: '1987-04-18',
    phone: '+(90) 532 333 22 11',
    email: 'emre.celik@company.com',
    department: 'Analytics',
    position: 'Senior'
  },
  {
    id: '8',
    firstName: 'Selin',
    lastName: 'Doğan',
    dateOfEmployment: '2023-07-12',
    dateOfBirth: '1995-09-25',
    phone: '+(90) 532 999 88 77',
    email: 'selin.dogan@company.com',
    department: 'Tech',
    position: 'Junior'
  },
  {
    id: '9',
    firstName: 'Burak',
    lastName: 'Yıldız',
    dateOfEmployment: '2022-04-05',
    dateOfBirth: '1989-11-12',
    phone: '+(90) 532 555 44 33',
    email: 'burak.yildiz@company.com',
    department: 'Analytics',
    position: 'Medior'
  },
  {
    id: '10',
    firstName: 'Gamze',
    lastName: 'Şahin',
    dateOfEmployment: '2023-09-01',
    dateOfBirth: '1994-01-28',
    phone: '+(90) 532 222 11 00',
    email: 'gamze.sahin@company.com',
    department: 'Tech',
    position: 'Junior'
  },
  {
    id: '11',
    firstName: 'Can',
    lastName: 'Koç',
    dateOfEmployment: '2021-12-15',
    dateOfBirth: '1986-06-07',
    phone: '+(90) 532 888 77 66',
    email: 'can.koc@company.com',
    department: 'Analytics',
    position: 'Senior'
  },
  {
    id: '12',
    firstName: 'Elif',
    lastName: 'Polat',
    dateOfEmployment: '2023-03-28',
    dateOfBirth: '1992-10-14',
    phone: '+(90) 532 444 33 22',
    email: 'elif.polat@company.com',
    department: 'Tech',
    position: 'Medior'
  },
  {
    id: '13',
    firstName: 'Murat',
    lastName: 'Aydın',
    dateOfEmployment: '2022-06-10',
    dateOfBirth: '1990-02-19',
    phone: '+(90) 532 111 22 33',
    email: 'murat.aydin@company.com',
    department: 'Analytics',
    position: 'Junior'
  }
];

// Reducer
function employeeReducer(state = initialState, action) {
  switch (action.type) {
    case ActionTypes.LOAD_EMPLOYEES:
      return {
        ...state,
        employees: [...sampleEmployees],
        loading: false
      };

    case ActionTypes.ADD_EMPLOYEE:
      return {
        ...state,
        employees: [...state.employees, action.payload],
        currentEmployee: null
      };

    case ActionTypes.UPDATE_EMPLOYEE:
      return {
        ...state,
        employees: state.employees.map(emp => 
          emp.id === action.payload.id ? action.payload : emp
        ),
        currentEmployee: null
      };

    case ActionTypes.DELETE_EMPLOYEE:
      return {
        ...state,
        employees: state.employees.filter(emp => emp.id !== action.payload),
        currentEmployee: null
      };

    case ActionTypes.SET_CURRENT_EMPLOYEE:
      return {
        ...state,
        currentEmployee: action.payload
      };

    case ActionTypes.CLEAR_CURRENT_EMPLOYEE:
      return {
        ...state,
        currentEmployee: null
      };

    default:
      return state;
  }
}

export const store = createStore(employeeReducer);

export const loadEmployees = () => ({
  type: ActionTypes.LOAD_EMPLOYEES
});

export const addEmployee = (employee) => ({
  type: ActionTypes.ADD_EMPLOYEE,
  payload: employee
});

export const updateEmployee = (employee) => ({
  type: ActionTypes.UPDATE_EMPLOYEE,
  payload: employee
});

export const deleteEmployee = (employeeId) => ({
  type: ActionTypes.DELETE_EMPLOYEE,
  payload: employeeId
});

export const setCurrentEmployee = (employee) => ({
  type: ActionTypes.SET_CURRENT_EMPLOYEE,
  payload: employee
});

export const clearCurrentEmployee = () => ({
  type: ActionTypes.CLEAR_CURRENT_EMPLOYEE
});

export const getEmployees = (state) => state.employees;
export const getCurrentEmployee = (state) => state.currentEmployee;
export const getEmployeeById = (state, id) => 
  state.employees.find(emp => emp.id === id);
