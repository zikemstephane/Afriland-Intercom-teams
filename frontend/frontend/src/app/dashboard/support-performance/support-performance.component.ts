import { Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShortenIdPipe } from '../../pipes/shorten-id.pipe';

interface Conversation {
  id: string;
  assignee_id: string | null;
  created_at?: number;
  source?: {
    type?: string;
  };
  messages?: Message[];
  status?: 'open' | 'closed' | 'pending';
}

interface Message {
  created_at: number;
  type: string;
}

@Component({
  selector: 'app-support-performance',
  standalone: true,
  imports: [CommonModule, NgChartsModule, ShortenIdPipe, FormsModule],
  templateUrl: './support-performance.component.html',
  styleUrls: ['./support-performance.component.scss'],
})
export class SupportPerformanceComponent implements OnInit {
  lastUpdated: Date = new Date();
    currentDate: Date = new Date();

    loading = false;       // ← déjà ajouté probablement
  error: string | null = null;  // ← ajoute cette ligne
  // Configuration des vues
  views = [
    { id: 'summary', label: 'Résumé', icon: 'fa-chart-bar' },
    { id: 'table', label: 'Tableau', icon: 'fa-table' },
    { id: 'calendar', label: 'Calendrier', icon: 'fa-calendar' },
  ];
  activeView = 'summary';

  // Données et filtres
  conversations: Conversation[] = [];
  filteredConversations: Conversation[] = [];
  availableChannels: string[] = ['email', 'chat', 'phone', 'social'];
  timeRange = '7d';
  channelFilter = 'all';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  // Tri
  sortField = 'created_at';
  sortDesc = true;

  // Calendrier
  currentMonth = new Date();
  weekdays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  calendarDays: any[] = [];

  // KPI
  totalConversations = 0;
  respondedCount = 0;
  avgResponseTime = 24;
  satisfactionScore = 82;
  conversationTrend = 5.2;
  responseTimeTrend = -12.5;

  // Graphiques
  statusChartData: ChartData<'doughnut'> = {
    labels: ['Répondues', 'En attente', 'Non assignées'],
    datasets: [
      {
        data: [65, 15, 20],
        backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
      },
    ],
  };

  volumeChartData: ChartData<'bar'> = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [
      {
        label: 'Nouvelles conversations',
        data: [12, 19, 15, 21, 14, 8, 5],
        backgroundColor: '#3F51B5',
      },
      {
        label: 'Conversations résolues',
        data: [8, 12, 10, 15, 11, 6, 3],
        backgroundColor: '#4CAF50',
      },
    ],
  };

  chartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      legend: { position: 'right' },
      tooltip: { enabled: true },
    },
  };

  volumeChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    scales: {
      x: { stacked: false },
      y: { beginAtZero: true },
    },
  };

  constructor() {}

  ngOnInit(): void {
    this.loadData();
    this.generateCalendar();
  }

  loadData(): void {
    // Simulation de données
    this.conversations = this.generateMockData(50);
    this.applyFilters();
    this.updateCharts();
  }

  applyFilters(): void {
    let filtered = [...this.conversations];

    // Filtre par canal
    if (this.channelFilter !== 'all') {
      filtered = filtered.filter((c) => c.source?.type === this.channelFilter);
    }

    // Filtre temporel (simplifié)
    const now = new Date().getTime();
    let timeThreshold = now;

    switch (this.timeRange) {
      case '24h':
        timeThreshold -= 24 * 60 * 60 * 1000;
        break;
      case '7d':
        timeThreshold -= 7 * 24 * 60 * 60 * 1000;
        break;
      case '30d':
        timeThreshold -= 30 * 24 * 60 * 60 * 1000;
        break;
    }

    filtered = filtered.filter((c) => (c.created_at || 0) >= timeThreshold);

    this.filteredConversations = filtered;
    this.updatePagination();
    this.updateKPIs();
  }

  updateKPIs(): void {
    this.totalConversations = this.filteredConversations.length;
    this.respondedCount = this.filteredConversations.filter(
      (c) => this.getStatus(c) === 'Répondu'
    ).length;
  }

  updateCharts(): void {
    this.statusChartData = {
      labels: ['Répondues', 'En attente', 'Non assignées'],
      datasets: [
        {
          data: [
            this.filteredConversations.filter(
              (c) => this.getStatus(c) === 'Répondu'
            ).length,
            this.filteredConversations.filter(
              (c) => this.getStatus(c) === 'En attente'
            ).length,
            this.filteredConversations.filter(
              (c) => this.getStatus(c) === 'Non assigné'
            ).length,
          ],
          backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
        },
      ],
    };
  }

  // Méthodes utilitaires
  getStatus(conv: Conversation): string {
    if (conv.status === 'pending') return 'En attente';
    if (conv.assignee_id) return 'Répondu';
    return 'Non assigné';
  }

  generateCalendar(): void {
    // Implémentation simplifiée
    const daysInMonth = new Date(
      this.currentMonth.getFullYear(),
      this.currentMonth.getMonth() + 1,
      0
    ).getDate();

    this.calendarDays = Array.from({ length: daysInMonth }, (_, i) => ({
      date: new Date(
        this.currentMonth.getFullYear(),
        this.currentMonth.getMonth(),
        i + 1
      ),
      isCurrentMonth: true,
      hasEvents: Math.random() > 0.7,
      events:
        Math.random() > 0.5
          ? [
              {
                type: 'conversation',
                count: Math.floor(Math.random() * 5) + 1,
              },
              { type: 'response', count: Math.floor(Math.random() * 3) + 1 },
            ]
          : [],
    }));
  }

  // Méthodes pour la pagination et le tri
  updatePagination(): void {
    this.totalPages = Math.ceil(
      this.filteredConversations.length / this.itemsPerPage
    );
    this.currentPage = Math.min(this.currentPage, this.totalPages);
  }

  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortDesc = !this.sortDesc;
    } else {
      this.sortField = field;
      this.sortDesc = true;
    }

    this.filteredConversations.sort((a, b) => {
      const valA = a[field as keyof Conversation];
      const valB = b[field as keyof Conversation];

      // Gérer les cas où valA ou valB sont null/undefined
      if (valA == null && valB == null) return 0;
      if (valA == null) return 1;
      if (valB == null) return -1;

      // Comparaison typée : string ou nombre
      if (typeof valA === 'string' && typeof valB === 'string') {
        return valA.localeCompare(valB) * (this.sortDesc ? -1 : 1);
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * (this.sortDesc ? -1 : 1);
      }

      // Fallback générique
      return (
        (valA > valB ? 1 : valA < valB ? -1 : 0) * (this.sortDesc ? -1 : 1)
      );
    });
  }

  // Méthodes pour la génération de données de test
  generateMockData(count: number): Conversation[] {
    return Array.from({ length: count }, (_, i) => ({
      id: `conv-${Math.random().toString(36).substr(2, 8)}`,
      assignee_id:
        Math.random() > 0.3
          ? `user-${Math.floor(Math.random() * 5) + 1}`
          : null,
      created_at:
        Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000),
      source: {
        type: this.availableChannels[
          Math.floor(Math.random() * this.availableChannels.length)
        ],
      },
      status:
        Math.random() > 0.7
          ? 'pending'
          : Math.random() > 0.5
          ? 'open'
          : 'closed',
      messages: Array.from(
        { length: Math.floor(Math.random() * 5) + 1 },
        () => ({
          created_at:
            Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000),
          type: Math.random() > 0.5 ? 'admin' : 'user',
        })
      ),
    }));
  }
  refreshData(): void {
    this.loading = true;

    // Simule un délai pour charger les données (ex: appel API)
    setTimeout(() => {
      this.loadData(); // Recharge les données
      this.loading = false;
      console.log('🔄 Données rafraîchies');
    }, 1000);
  }

formatTimestamp(timestamp?: number): string {
  if (!timestamp) return 'Non défini';

  const date = new Date(timestamp);
  return date.toLocaleString(); // ou autre format
}

getAssigneeName(assignee: any): string {
  if (!assignee) return 'Aucun';
  return assignee.name || assignee.username || 'Inconnu';
}
viewDetails(conversation: any): void {
  console.log('Détails de la conversation:', conversation);
  // tu peux ajouter de la navigation ou de l'affichage modale ici
}
assignToMe(conversation: any): void {
  // Ajoute ici la logique pour t'assigner la conversation
  console.log('Assigné à moi:', conversation);
}
calculateResponseTime(conversation: any): string {
  if (!conversation.first_response_time) return 'N/A';

  const responseTime = conversation.first_response_time; // supposé en secondes
  const minutes = Math.floor(responseTime / 60);
  const seconds = responseTime % 60;

  return `${minutes}min ${seconds}s`;
}

  // Aller au mois précédent
  prevMonth(): void {
    const currentMonth = this.currentDate.getMonth();
    this.currentDate = new Date(this.currentDate.setMonth(currentMonth - 1));
  }

  // Aller au mois suivant
  nextMonth(): void {
    const currentMonth = this.currentDate.getMonth();
    this.currentDate = new Date(this.currentDate.setMonth(currentMonth + 1));
  }
    prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // 📄 Naviguer vers la page suivante
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
}
