import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Account } from '../classes/account';

@Injectable({
  providedIn: 'root',
})
export class AccountService {

  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2804/accounts"

  public saveAccount(account: any):Observable<Account>{
    return this.http.post<Account>(`${this.BASE_URL}/save`, account);
  }

  public getAllAccounts():Observable<Account[]>{
    return this.http.get<Account[]>(`${this.BASE_URL}`);
  }
}
