import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Payment } from '../classes/payment';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {

  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2806/payments"

  // The backend also marks the package as paid and credits the provider
  public savePayment(payment: any):Observable<Payment>{
    return this.http.post<Payment>(`${this.BASE_URL}/save`, payment);
  }

  // The backend finds the payment by its invoice number, not by its id
  public cancelPayment(invoiceNumber: string):Observable<string>{
    return this.http.delete(`${this.BASE_URL}/${encodeURIComponent(invoiceNumber)}`, {responseType: 'text'});
  }

  public getAllPayments():Observable<Payment[]>{
    return this.http.get<Payment[]>(`${this.BASE_URL}`);
  }
}
