import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CargoPackage } from '../classes/package';

@Injectable({
  providedIn: 'root',
})
export class PackageService {

  constructor(private http: HttpClient) {}

  private BASE_URL = "http://localhost:2805/packages"

  public savePackage(cargoPackage: any):Observable<CargoPackage>{
    return this.http.post<CargoPackage>(`${this.BASE_URL}/save`, cargoPackage);
  }

  public updatePackage(packageId: string, upPackage: any):Observable<CargoPackage>{
    return this.http.put<CargoPackage>(`${this.BASE_URL}/${packageId}`, upPackage);
  }

  public getAllPackages():Observable<CargoPackage[]>{
    return this.http.get<CargoPackage[]>(`${this.BASE_URL}`);
  }

  // Finds the package in the full list
  public getPackageById(packageId: string):Observable<CargoPackage | undefined>{
    return this.getAllPackages().pipe(
      map(packages => (packages ?? []).find(cargoPackage => cargoPackage.id === packageId))
    );
  }

  // The address of the saved photo. The photo's own name at the end makes
  // the browser load the new picture after a change.
  public imageUrl(cargoPackage: CargoPackage): string | null {
    if (!cargoPackage.packageImage) {
      return null;
    }
    const name = encodeURIComponent(cargoPackage.packageImage.split('/').pop() ?? '');
    return `${this.BASE_URL}/image-view/${cargoPackage.id}?v=${name}`;
  }

  // Sends the photo and receives the place where the backend stored it
  public uploadImage(photo: Blob):Observable<string>{
    const data = new FormData();
    data.append('file', photo, 'package.png');
    return this.http.post(`${this.BASE_URL}/image-upload`, data, {responseType: 'text'});
  }
}
