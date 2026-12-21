import {
  AgentRun,
  AgentEvent,
  BudgetAnalysis,
  Expense,
  GroupMember,
  Itinerary,
  LocationRef,
  Trip,
  TripComment,
  ActivityVoteSummary,
  User,
  PackingListResponse,
  HeritageGuideResponse,
  GroupSplitLedger,
  TripWeatherAdvisoryResponse,
  TravelVoucherData,
} from '../types';

const RAW_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const BASE_URL = RAW_API_URL
  ? RAW_API_URL.endsWith('/api/v1')
    ? RAW_API_URL
    : `${RAW_API_URL}/api/v1`
  : '/api/v1';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('tripmind_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('tripmind_token', token);
    } else {
      localStorage.removeItem('tripmind_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    let response: Response;
    try {
      response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });
    } catch {
      throw new Error('Network error: unable to connect to TripMind API server.');
    }

    const rawText = await response.text();
    let data: any = null;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      if (
        response.status === 401 &&
        !endpoint.startsWith('/auth/login') &&
        !endpoint.startsWith('/auth/register') &&
        !endpoint.startsWith('/auth/google')
      ) {
        this.setToken(null);
      }
      const errorMsg =
        data?.message ||
        data?.detail?.message ||
        (typeof data?.detail === 'string' ? data.detail : null) ||
        `Request failed (${response.status})`;
      throw new Error(errorMsg);
    }

    return data?.data;
  }

  // Auth
  async login(credentials: { email: string; password: string }) {
    const data = await this.request<{ access_token: string; user_id: string; email: string; username: string; full_name: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    this.setToken(data.access_token);
    return data;
  }

  async register(payload: any) {
    const data = await this.request<{ access_token: string; user_id: string; email: string; username: string; full_name: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    this.setToken(data.access_token);
    return data;
  }

  async getAuthProviders(): Promise<{ google: { enabled: boolean; client_id: string | null } }> {
    return this.request<{ google: { enabled: boolean; client_id: string | null } }>('/auth/providers');
  }

  async googleLogin(idToken: string) {
    const data = await this.request<{ access_token: string; user_id: string; email: string; username: string; full_name: string }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ id_token: idToken }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async updateMe(payload: any): Promise<User> {
    return this.request<User>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  logout() {
    this.setToken(null);
  }

  async changePassword(currentPassword: string, newPassword: string) {
    const data = await this.request<{ access_token: string; user_id: string; email: string; username: string; full_name: string }>(
      '/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      }
    );
    this.setToken(data.access_token);
    return data;
  }

  async logoutAllSessions() {
    await this.request<{ revoked: boolean }>('/auth/logout-all', {
      method: 'POST',
    });
    this.setToken(null);
  }

  // Trips
  async createTrip(tripData: any): Promise<Trip> {
    return this.request<Trip>('/trips/', {
      method: 'POST',
      body: JSON.stringify(tripData),
    });
  }

  async listTrips(): Promise<Trip[]> {
    return this.request<Trip[]>('/trips/');
  }

  async getTrip(tripId: string): Promise<Trip> {
    return this.request<Trip>(`/trips/${tripId}`);
  }

  async updateTrip(tripId: string, updates: any): Promise<Trip> {
    return this.request<Trip>(`/trips/${tripId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteTrip(tripId: string): Promise<boolean> {
    return this.request<boolean>(`/trips/${tripId}`, {
      method: 'DELETE',
    });
  }

  // Itineraries
  async generateItinerary(tripId: string): Promise<Itinerary> {
    return this.request<Itinerary>(`/itineraries/${tripId}/generate`, {
      method: 'POST',
    });
  }

  async getItinerary(tripId: string, version?: number): Promise<Itinerary> {
    const endpoint = version ? `/itineraries/${tripId}?version=${version}` : `/itineraries/${tripId}`;
    return this.request<Itinerary>(endpoint);
  }

  async reorderActivities(tripId: string, dayNumber: number, activityIds: string[]): Promise<Itinerary> {
    return this.request<Itinerary>(`/itineraries/${tripId}/reorder`, {
      method: 'PATCH',
      body: JSON.stringify({ day_number: dayNumber, activity_ids: activityIds }),
    });
  }

  async updateActivity(tripId: string, activityId: string, updates: any): Promise<Itinerary> {
    return this.request<Itinerary>(`/itineraries/${tripId}/activities/${activityId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async exportItinerary(tripId: string): Promise<any> {
    return this.request<any>(`/itineraries/${tripId}/export`);
  }

  // Places
  async searchPlaces(query: string): Promise<LocationRef[]> {
    return this.request<LocationRef[]>(`/places/search?q=${encodeURIComponent(query)}`);
  }

  async getNearbyPlaces(lat: number, lng: number, city?: string): Promise<any[]> {
    const cityParam = city ? `&city=${encodeURIComponent(city)}` : '';
    return this.request<any[]>(`/places/nearby?lat=${lat}&lng=${lng}${cityParam}`);
  }

  // Budget
  async getBudgetAnalysis(tripId: string): Promise<BudgetAnalysis> {
    return this.request<BudgetAnalysis>(`/budget/${tripId}`);
  }

  async addExpense(tripId: string, expense: any): Promise<Expense> {
    return this.request<Expense>(`/budget/${tripId}/expenses`, {
      method: 'POST',
      body: JSON.stringify(expense),
    });
  }

  async listExpenses(tripId: string): Promise<Expense[]> {
    return this.request<Expense[]>(`/budget/${tripId}/expenses`);
  }

  async deleteExpense(tripId: string, expenseId: string): Promise<boolean> {
    return this.request<boolean>(`/budget/${tripId}/expenses/${expenseId}`, {
      method: 'DELETE',
    });
  }

  // Groups
  async inviteToTrip(tripId: string, email: string, role = 'editor'): Promise<any> {
    return this.request<any>(`/groups/${tripId}/invite`, {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    });
  }

  async joinTrip(token: string): Promise<GroupMember> {
    return this.request<GroupMember>(`/groups/join/${token}`, {
      method: 'POST',
    });
  }

  async listMembers(tripId: string): Promise<GroupMember[]> {
    return this.request<GroupMember[]>(`/groups/${tripId}/members`);
  }

  async voteActivity(tripId: string, activityId: string, vote: number): Promise<boolean> {
    return this.request<boolean>(`/groups/${tripId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ activity_id: activityId, vote }),
    });
  }

  async listVotes(tripId: string): Promise<ActivityVoteSummary[]> {
    return this.request<ActivityVoteSummary[]>(`/groups/${tripId}/votes`);
  }

  async addComment(tripId: string, content: string, dayNumber?: number, activityId?: string): Promise<TripComment> {
    return this.request<TripComment>(`/groups/${tripId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, day_number: dayNumber, activity_id: activityId }),
    });
  }

  async listComments(tripId: string): Promise<TripComment[]> {
    return this.request<TripComment[]>(`/groups/${tripId}/comments`);
  }

  // Guides & Smart Travel Assistants
  async getPackingList(tripId: string): Promise<PackingListResponse> {
    return this.request<PackingListResponse>(`/trips/${tripId}/packing-list`);
  }

  async togglePackingItem(tripId: string, itemId: string, isPacked: boolean): Promise<PackingListResponse> {
    return this.request<PackingListResponse>(`/trips/${tripId}/packing-list/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_packed: isPacked }),
    });
  }

  async getHeritageGuide(tripId: string): Promise<HeritageGuideResponse> {
    return this.request<HeritageGuideResponse>(`/trips/${tripId}/heritage-guide`);
  }

  // Weather & Safety Advisory
  async getWeatherAdvisory(tripId: string): Promise<TripWeatherAdvisoryResponse> {
    return this.request<TripWeatherAdvisoryResponse>(`/trips/${tripId}/weather-advisory`);
  }

  // Expense Splitting & Settlements
  async getGroupSplits(tripId: string): Promise<GroupSplitLedger> {
    return this.request<GroupSplitLedger>(`/trips/${tripId}/splits`);
  }

  async recordSettlement(tripId: string, fromUserId: string, toUserId: string, amount: number): Promise<boolean> {
    return this.request<boolean>(`/trips/${tripId}/splits/record-settlement`, {
      method: 'POST',
      body: JSON.stringify({ from_user_id: fromUserId, to_user_id: toUserId, amount }),
    });
  }

  // Calendar & Travel Voucher Export
  getCalendarIcsUrl(tripId: string): string {
    return `${BASE_URL}/trips/${tripId}/export/calendar.ics`;
  }

  async downloadCalendarIcs(tripId: string, filename: string): Promise<void> {
    const headers: Record<string, string> = {};
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    const response = await fetch(this.getCalendarIcsUrl(tripId), { headers });
    if (!response.ok) {
      throw new Error('Failed to export calendar file. Ensure an itinerary is generated first.');
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  async getTravelVoucher(tripId: string): Promise<TravelVoucherData> {
    return this.request<TravelVoucherData>(`/trips/${tripId}/export/voucher`);
  }

  // Agents
  async getLatestAgentRun(tripId: string): Promise<AgentRun> {
    return this.request<AgentRun>(`/agents/${tripId}/latest-run`);
  }

  async listAgentEvents(tripId: string): Promise<AgentEvent[]> {
    return this.request<AgentEvent[]>(`/agents/${tripId}/events`);
  }

  async checkProvidersHealth(): Promise<any> {
    return this.request<any>('/agents/providers/health');
  }
}

export const api = new ApiClient();

