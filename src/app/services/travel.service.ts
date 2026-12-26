import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Travel } from '../classes/travel';

@Injectable({
  providedIn: 'root',
})
export class TravelService {

  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2802/travels"

  public saveTravel(travel: any):Observable<Travel>{
    return this.http.post<Travel>(`${this.BASE_URL}/save`, travel);
  }

  public updateTravel(travelId: number, upTravel: any):Observable<Travel>{
    return this.http.put<Travel>(`${this.BASE_URL}/${travelId}`, upTravel);
  }

  // The backend sends the travel together with its provider
  public getTravelById(travelId: number):Observable<Travel>{
    return this.http.get<{ travelDto: Travel }>(`${this.BASE_URL}/${travelId}`).pipe(
      map(response => response.travelDto)
    );
  }

  public deleteTravel(travelId: number):Observable<string>{
    return this.http.delete(`${this.BASE_URL}/${travelId}`, {responseType: 'text'});
  }

  public closeTravel(travelId: number):Observable<string>{
    return this.http.patch(`${this.BASE_URL}/${travelId}/closed`, null, {responseType: 'text'});
  }

  public openTravel(travelId: number):Observable<string>{
    return this.http.patch(`${this.BASE_URL}/${travelId}/opened`, null, {responseType: 'text'});
  }

  public getAllTravels():Observable<Travel[]>{
    return this.http.get<Travel[]>(`${this.BASE_URL}`);
  }
}
