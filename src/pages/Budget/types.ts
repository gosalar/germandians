import type { BudgetState, MonthlyFieldId, OfficialFeeId, OneOffFieldId } from '@/utils/budget';

export type BudgetAction =
  | { type: 'set-months'; value: string }
  | { type: 'set-exchange-rate'; value: string }
  | { type: 'set-monthly'; field: MonthlyFieldId; value: string }
  | { type: 'set-one-off'; field: OneOffFieldId; value: string }
  | { type: 'add-custom'; id: string }
  | { type: 'update-custom'; id: string; key: 'label' | 'amount'; value: string }
  | { type: 'remove-custom'; id: string }
  | { type: 'toggle-official'; fee: OfficialFeeId }
  | { type: 'set-extra-courses'; value: string };

export function updateBudget(budget: BudgetState, action: BudgetAction): BudgetState {
  switch (action.type) {
    case 'set-months':
      return { ...budget, months: action.value };
    case 'set-exchange-rate':
      return { ...budget, exchangeRate: action.value };
    case 'set-monthly':
      return { ...budget, monthly: { ...budget.monthly, [action.field]: action.value } };
    case 'set-one-off':
      return { ...budget, oneOff: { ...budget.oneOff, [action.field]: action.value } };
    case 'add-custom':
      return {
        ...budget,
        customOneOffs: [...budget.customOneOffs, { id: action.id, label: '', amount: '' }],
      };
    case 'update-custom':
      return {
        ...budget,
        customOneOffs: budget.customOneOffs.map((item) =>
          item.id === action.id ? { ...item, [action.key]: action.value } : item,
        ),
      };
    case 'remove-custom':
      return {
        ...budget,
        customOneOffs: budget.customOneOffs.filter((item) => item.id !== action.id),
      };
    case 'toggle-official': {
      const nextChecked = !budget.officialFees[action.fee];
      return {
        ...budget,
        officialFees: { ...budget.officialFees, [action.fee]: nextChecked },
        extraUniAssistCourses:
          action.fee === 'uniAssist' && !nextChecked ? '' : budget.extraUniAssistCourses,
      };
    }
    case 'set-extra-courses':
      return { ...budget, extraUniAssistCourses: action.value };
  }
}
