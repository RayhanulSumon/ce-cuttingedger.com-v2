export type CreditFilterType = 'all' | 'purchase' | 'usage';

export function getCreditStatusBadgeClass(statusLabel: string): string {
    if (statusLabel === 'Credited' || statusLabel === 'Completed') {
        return 'border-success/25 bg-success-soft text-success';
    }
    if (statusLabel === 'Pending Approval') {
        return 'border-warning/25 bg-warning-soft text-warning';
    }
    if (statusLabel === 'Cancelled') {
        return 'border-danger/25 bg-danger-soft text-danger';
    }
    return 'border-info/25 bg-info-soft text-info';
}
