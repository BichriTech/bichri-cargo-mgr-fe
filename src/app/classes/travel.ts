export class Travel {

    id: number = 0;
    travelCode: string = '';
    departureDate: string = ''; // YYYY-MM-DD
    arrivalDate: string = ''; // YYYY-MM-DD
    origin: string = '';
    destination: string = '';
    status: string = '';
    codeProvider: string = '';
}

// The places in the "From" and "To" lists. Add a line here to add a place.
export const TRAVEL_PLACES = [
    { value: 'SENEGAL', label: 'Senegal' },
    { value: 'USA', label: 'USA' },
];
