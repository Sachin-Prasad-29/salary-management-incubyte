/** Stub — Batch 1 green will replace this with the real create/edit form. */
export type EmployeeFormValues = {
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  country: string;
  employmentType: string;
  hireDate: string;
  salary: number;
};

export type EmployeeFormProps = {
  mode: 'create' | 'edit';
  onSubmit: (values: EmployeeFormValues) => void | Promise<void>;
  onCancel?: () => void;
  countries: { code: string; name: string; currency?: string }[];
  departments: string[];
  jobTitles: string[];
  employmentTypes: string[];
  submitting?: boolean;
  initialValues?: Partial<EmployeeFormValues>;
};

export function EmployeeForm(_props: EmployeeFormProps) {
  return null;
}
