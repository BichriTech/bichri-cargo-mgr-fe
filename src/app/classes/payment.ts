export class Payment {

    id: string = '';
    invoiceNumber: string = '';
    invoiceDate: string = '';
    totalAmount: number = 0; // dollars
    amountInLetter: string = '';
    codeClient: string = '';
    packageCode: string = '';
    paymentMethod: string = '';
    paymentStatus: string = '';
}

export const PAYMENT_METHODS = [
    { value: 'CASH', label: 'Cash' },
    { value: 'TRANSFER', label: 'Transfer' },
];
