import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Client } from '../classes/client';

@Injectable({
  providedIn: 'root',
})
export class ClientService {

  /**
   *
   */
  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2801/clients"

  public saveClient(client: any):Observable<Object>{
    return this.http.post(`${this.BASE_URL}`+ "/save", client);
  }

  public updateClient(clientId: number, upClient: any):Observable<Object>{
    return this.http.put(`${this.BASE_URL}/${clientId}`, upClient);
  }

  public deleteClient(clientId: number):Observable<Object>{
    return this.http.delete(`${this.BASE_URL}/${clientId}`, {responseType: 'text'});
  }

  public getAllClients():Observable<Client[]>{
    return this.http.get<Client[]>(`${this.BASE_URL}`);
  }

  // Finds the client in the full list. If the backend has GET /clients/{id},
  // use this instead: return this.http.get<Client>(`${this.BASE_URL}/${clientId}`);
  public getClientById(clientId: number):Observable<Client | undefined>{
    return this.getAllClients().pipe(
      map(clients => clients.find(client => client.id === clientId))
    );
  }


}
