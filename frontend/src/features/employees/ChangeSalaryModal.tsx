/** Stub — Batch 2 green will replace this with the real change-salary modal. */
export type ChangeSalaryValues = {
  newSalary: number;
  reason: string;
  effectiveDate: string;
};

export type ChangeSalaryModalProps = {
  opened: boolean;
  onClose: () => void;
  employee: {
    id: string;
    fullName: string;
    country: string;
    currency: string;
    salary: number;
  };
  onSubmit: (values: ChangeSalaryValues) => void | Promise<void>;
  submitting?: boolean;
  serverError?: string | null;
};

export function ChangeSalaryModal(_props: ChangeSalaryModalProps) {
  return null;
}
