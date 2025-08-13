import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { timeout } from 'rxjs/operators'; // Assure-toi que c'est bien importé !

import { catchError, map, tap } from 'rxjs/operators';

interface ConversationWithMessages {
  conversationId: string;
  messages: Message[];
}
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080'
};

interface Message {
  id: string;
  body: string;
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class IntercomService {
  private readonly apiBaseUrl = environment.apiBaseUrl; // Configurer dans environment.ts
  private readonly endpoints = {
    intercomData: `${this.apiBaseUrl}/webhook/intercom`,
    conversations: `${this.apiBaseUrl}/webhook/intercom/conversations/messages`
  };

  constructor(private http: HttpClient) { 
    console.log('IntercomService initialized with base URL:', this.apiBaseUrl);
  }

  /**
   * Récupère les données basiques d'Intercom
   */
  getIntercomData(): Observable<string[]> {
    return this.http.get<string[]>(this.endpoints.intercomData).pipe(
      tap(data => console.log('Received Intercom data:', data)),
      catchError(this.handleError)
    );
  }

  /**
   * Récupère toutes les conversations avec leurs messages
   */
  getAllConversationsWithMessages(): Observable<ConversationWithMessages[]> {
      console.log("🔁 Requête en cours vers l’API Intercom...");
    return this.http.get<ConversationWithMessages[]>(this.endpoints.conversations).pipe(
      timeout(80000),
      tap(data => {
        console.log(`Fetched ${data.length} conversations`);
        data.forEach(conv => {
          console.log(`Conversation ${conv.conversationId} has ${conv.messages.length} messages`);
        });
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Gestion centralisée des erreurs
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Client error: ${error.error.message}`;
    } else {
      // Erreur côté serveur
      errorMessage = `Server error: ${error.status} - ${error.statusText || ''}\nMessage: ${error.error?.message || error.message}`;
    }
    
    console.error('API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Méthode pour récupérer une conversation spécifique
   */
  getConversationById(conversationId: string): Observable<ConversationWithMessages> {
    const url = `${this.endpoints.conversations}/${conversationId}`;
    return this.http.get<ConversationWithMessages>(url).pipe(
      tap(conv => console.log(`Fetched conversation ${conv.conversationId} with ${conv.messages.length} messages`)),
      catchError(this.handleError)
    );
  }
}