import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { IntercomService } from '../services/intercom.service';
import { ShortenIdPipe } from '../pipes/shorten-id.pipe';
import { ChangeDetectorRef } from '@angular/core';

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-inter',
  standalone: true,
  imports: [CommonModule,ShortenIdPipe],
  templateUrl: './inter.component.html',
  styleUrls: ['./inter.component.scss'],
})
export class InterComponent implements OnInit {
  conversations: any[] = [];
  selectedConversation: any = null;
  isLoading = true;
  errorMessage = '';

  @ViewChild('messageSection') messageSection!: ElementRef;

  constructor(
    private intercomService: IntercomService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fetchConversations();
  }

  fetchConversations(): void {
    this.isLoading = true;
    this.intercomService.getAllConversationsWithMessages().subscribe({
      next: (data) => {
        const grouped = data.reduce((acc: any, msg: any) => {
          const convId = msg.conversationId;

          if (!acc[convId]) {
            acc[convId] = { conversationId: convId, messages: [] };
          }

          acc[convId].messages.push(...msg.messages); // Ajoute tous les messages
          return acc;
        }, {});

        this.conversations = Object.values(grouped);
        this.isLoading = false;
      },
      error: (err) => {
        console.error(
          '❌ Erreur lors de la récupération des conversations :',
          err
        );
        this.errorMessage = 'Erreur lors du chargement des conversations.';
        this.isLoading = false;
      },
    });
  }

  toggleConversation(conversation: any): void {
    if (
      this.selectedConversation?.conversationId === conversation.conversationId
    ) {
      this.selectedConversation = null;
    } else {
      this.selectedConversation = conversation;

      // Attendre que Angular détecte les changements et que le DOM soit prêt
      this.cdr.detectChanges();

      // Ensuite scroll
      setTimeout(() => {
        this.messageSection?.nativeElement.scrollIntoView({
          behavior: 'smooth',
        });
      }, 0);
    }
  }

  closeConversation(): void {
    this.selectedConversation = null;
  }

  shortenId(id: string, maxLength: number = 8): string {
  if (!id) return '';
  
  if (id.length <= maxLength) {
    return id;
  }
  
  const partLength = Math.floor(maxLength / 2);
  return `${id.substring(0, partLength)}...${id.substring(id.length - partLength)}`;
}
}
