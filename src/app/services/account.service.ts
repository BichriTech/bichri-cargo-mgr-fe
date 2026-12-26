import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Account } from '../classes/account';
import { Provider } from '../classes/provider';

// What the backend sends for one account
export interface AccountDetails {
  accountDto: Account;
  providerDto: Provider;
}

@Injectable({
  providedIn: 'root',
})
export class AccountService {

  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2804/accounts"

  public saveAccount(account: any):Observable<Account>{
    return this.http.post<Account>(`${this.BASE_URL}/save`, account);
  }

  public updateAccount(accountId: number, upAccount: any):Observable<unknown>{
    return this.http.put(`${this.BASE_URL}/${accountId}`, upAccount);
  }

  public getAccountById(accountId: number):Observable<AccountDetails>{
    return this.http.get<AccountDetails>(`${this.BASE_URL}/${accountId}`);
  }

  public getAllAccounts():Observable<Account[]>{
    return this.http.get<Account[]>(`${this.BASE_URL}`);
  }
}
