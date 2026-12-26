// "Package" is a reserved word in some places, so this class is named CargoPackage
export class CargoPackage {

    id: string = '';
    packageCode: string = '';
    details: string = '';
    nbPackage: number = 1;
    receiveDate: string = ''; // YYYY-MM-DD
    weight: number = 0; // pounds
    price: number = 0; // dollars
    codeClient: string = '';
    travelCode: string = '';
    packageStatus: string = '';
    packageImage: string | null = null;
}

// How each status is shown to the user
export const PACKAGE_STATUS_LABELS: Record<string, string> = {
    PENDING: 'Pending',
    AVAILABLE: 'Available',
    PAID: 'Paid',
    DELIVERY: 'Delivery',
    CANCEL: 'Canceled',
};

// Only these packages are still waiting for a payment
export function canBePaid(cargoPackage: CargoPackage): boolean {
    return cargoPackage.packageStatus === 'PENDING' || cargoPackage.packageStatus === 'AVAILABLE';
}
