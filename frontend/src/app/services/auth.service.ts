import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

type LoginResponse = {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      name: string;
      email: string;
      createdAt: string;
    };
  };
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly tokenKey = 'taskflow_token';
  private readonly apiUrl = 'http://localhost:3000/api/auth';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response) => localStorage.setItem(this.tokenKey, response.data.token)),
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}
