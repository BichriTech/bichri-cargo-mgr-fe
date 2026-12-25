import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Provider } from '../classes/provider';

@Injectable({
  providedIn: 'root',
})
export class ProviderService {

  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2803/providers"

  public saveProvider(provider: any):Observable<Object>{
    return this.http.post(`${this.BASE_URL}`+ "/save", provider);
  }

  public updateProvider(providerId: number, upProvider: any):Observable<Object>{
    return this.http.put(`${this.BASE_URL}/${providerId}`, upProvider);
  }

  public deleteProvider(providerId: number):Observable<Object>{
    return this.http.delete(`${this.BASE_URL}/${providerId}`, {responseType: 'text'});
  }

  public getAllProviders():Observable<Provider[]>{
    return this.http.get<Provider[]>(`${this.BASE_URL}`);
  }

  // Finds the provider in the full list. If the backend has GET /provider/{id},
  // we gonna use this instead: return this.http.get<Client>(`${this.BASE_URL}/${clientId}`);

  public getProviderById(providerId: number):Observable<Provider | undefined>{
    return this.getAllProviders().pipe(
      map(providers => providers.find(provider => provider.id === providerId))
    );
  }
  
}
