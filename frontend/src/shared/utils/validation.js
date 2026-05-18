import * as yup from 'yup';

// Helper: coerce string select value to integer (handles "2" → 2, "" → NaN)
const selectInt = yup.number()
  .transform((val, orig) => (orig === '' || orig == null ? NaN : Number(orig)))
  .typeError('Please make a selection')
  .integer()
  .positive();

export const loginSchema = yup.object({
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

export const registerSchema = yup.object({
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Name is required'),
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase and a number')
    .required('Password is required'),
  password_confirmation: yup.string().oneOf([yup.ref('password')], 'Passwords must match').required('Confirm password is required'),
  tenant_name: yup.string().min(2, 'Organization name must be at least 2 characters').required('Organization name is required'),
});

export const apartmentSchema = yup.object({
  building_id: yup.number()
    .transform((val, orig) => (orig === '' || orig == null ? undefined : Number(orig)))
    .nullable().optional(),
  number: yup.string().min(1).max(10).required('Apartment number is required'),
  floor: yup.number()
    .transform((val, orig) => (orig === '' || orig == null ? 0 : Number(orig)))
    .min(0).required('Floor is required'),
  rent_amount: yup.number()
    .transform((val, orig) => (orig === '' || orig == null ? NaN : Number(orig)))
    .typeError('Rent amount must be a number')
    .positive('Rent amount must be greater than 0')
    .required('Rent amount is required'),
  status: yup.string().oneOf(['available', 'occupied', 'maintenance']).required('Status is required'),
  description: yup.string().max(1000).optional(),
});

export const buildingSchema = yup.object({
  name: yup.string().min(2).max(255).required('Building name is required'),
  address: yup.string().min(5).required('Address is required'),
  total_floors: yup.number().min(1).max(200).required('Total floors is required'),
});

export const paymentSchema = yup.object({
  apartment_id: selectInt.required('Please select an apartment'),
  amount: yup.number()
    .transform((val, orig) => (orig === '' || orig == null ? NaN : Number(orig)))
    .typeError('Amount must be a number')
    .positive('Amount must be greater than 0')
    .required('Amount is required'),
  payment_method: yup.string()
    .oneOf(['cash', 'card', 'bank_transfer', 'bkash', 'nagad', 'rocket'])
    .required('Payment method is required'),
  payment_date: yup.string().required('Payment date is required'),
  notes: yup.string().max(500).optional(),
});

export const complaintSchema = yup.object({
  apartment_id: selectInt.required('Please select an apartment'),
  title: yup.string().min(5).max(255).required('Title is required'),
  description: yup.string().min(10).max(2000).required('Description is required'),
  priority: yup.string().oneOf(['low', 'medium', 'high', 'urgent']).required('Priority is required'),
});

export const tenantSchema = yup.object({
  name: yup.string().min(2).max(255).required('Name is required'),
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  phone: yup.string()
    .matches(/^(\+?880)?01[3-9]\d{8}$/, 'Please enter a valid Bangladeshi phone number (e.g. 01712345678)')
    .optional().nullable(),
  apartment_id: selectInt.nullable().optional(),
  lease_start: yup.string().required('Move-in date is required'),
  rent_amount: yup.number()
    .transform((val, orig) => (orig === '' || orig == null ? undefined : Number(orig)))
    .positive('Rent must be greater than 0')
    .nullable().optional(),
});
