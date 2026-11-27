import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BuildingModel } from '../models/building.model';
import { BaseQueryParams, Page, PageableParams } from '../../../core/page.model';
import { BuildingRequest } from '../dtos/building.dto';

@Service()
export class BuildingService {
  private readonly http: HttpClient = inject(HttpClient);
  private readonly baseUrl: string = `${environment.apiUrl}/buildings`;

  public createBuilding(request: BuildingRequest): Observable<BuildingModel> {
    return this.http.post<BuildingModel>(this.baseUrl, request);
  }

  public getBuildingById(id: string): Observable<BuildingModel> {
    return this.http.get<BuildingModel>(`${this.baseUrl}/${id}`);
  }

  public getBuildings(query?: BaseQueryParams, pageable?: PageableParams): Observable<Page<BuildingModel>> {
    let params: HttpParams = new HttpParams();
    if (query?.search) {
      params = params.set('search', query.search);
    }
    if (query?.includeDeleted !== undefined) {
      params = params.set('includeDeleted', query.includeDeleted);
    }

    if (pageable?.page !== undefined) {
      params = params.set('page', pageable.page);
    }
    if (pageable?.size !== undefined) {
      params = params.set('size', pageable.size);
    }
    if (pageable?.sort) {
      params = params.set('sort', pageable.sort);
    }

    return this.http.get<Page<BuildingModel>>(this.baseUrl, { params });
  }

  public updateBuilding(id: string, request: BuildingRequest): Observable<BuildingModel> {
    return this.http.put<BuildingModel>(`${this.baseUrl}/${id}`, request);
  }

  public softDeleteBuilding(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  public hardDeleteBuilding(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/hard`);
  }

  public restoreBuilding(id: string): Observable<BuildingModel> {
    return this.http.patch<BuildingModel>(`${this.baseUrl}/${id}/restore`, {});
  }
}
