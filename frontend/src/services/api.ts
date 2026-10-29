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

const BASE_URL = '/api/v1';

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

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data?.message || data?.detail?.message || 'An error occurred';
      throw new Error(errorMsg);
    }

    return data.data;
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

