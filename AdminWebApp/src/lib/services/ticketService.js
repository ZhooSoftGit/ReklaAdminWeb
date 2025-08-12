
    import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';
    import { subDays, subHours } from 'date-fns';
    
    const initialTickets = [
      {
        id: 'TKT-001',
        userId: 'U-001',
        userName: 'Alice Johnson',
        userPhone: '111-222-3333',
        category: 'Billing Issue',
        status: 'Resolved',
        description: 'I was charged twice for my last ride. Please investigate and refund the extra charge.',
        createdAt: subDays(new Date(), 5),
        lastUpdatedAt: subDays(new Date(), 2),
        resolvedAt: subDays(new Date(), 2),
        comments: [
          { author: 'Admin', text: 'Looking into this for you, Alice.', date: subDays(new Date(), 4) },
          { author: 'Alice Johnson', text: 'Thank you!', date: subDays(new Date(), 4) },
          { author: 'Admin', text: 'We have found the duplicate charge and issued a refund. It should reflect in your account within 3-5 business days.', date: subDays(new Date(), 2), isInternal: false },
          { author: 'Admin', text: 'Refund processed via Stripe, transaction ID: ch_12345. Marked as resolved.', date: subDays(new Date(), 2), isInternal: true },
        ],
      },
      {
        id: 'TKT-002',
        userId: 'U-002',
        userName: 'Bob Williams',
        userPhone: '444-555-6666',
        category: 'Driver Feedback',
        status: 'In Progress',
        description: 'The driver of my ride yesterday (Ride ID: RIDE-789) was unprofessional and drove recklessly.',
        createdAt: subDays(new Date(), 1),
        lastUpdatedAt: subHours(new Date(), 3),
        resolvedAt: null,
        comments: [
          { author: 'Admin', text: 'Thank you for your feedback, Bob. We take this very seriously and are investigating the matter with the driver.', date: subHours(new Date(), 3), isInternal: false },
          { author: 'Admin', text: 'Contacted driver DRV1001. He claims there was a misunderstanding about the route. Will review vehicle GPS data.', date: subHours(new Date(), 2), isInternal: true },
        ],
      },
      {
        id: 'TKT-003',
        userId: 'U-003',
        userName: 'Charlie Brown',
        userPhone: '777-888-9999',
        category: 'Technical Support',
        status: 'Open',
        description: 'I am unable to add my new credit card to the app. It keeps giving me an error.',
        createdAt: subHours(new Date(), 5),
        lastUpdatedAt: subHours(new Date(), 5),
        resolvedAt: null,
        comments: [],
      },
       {
        id: 'TKT-004',
        userId: 'U-004',
        userName: 'Diana Prince',
        userPhone: '123-456-7890',
        category: 'Account Issue',
        status: 'Open',
        description: 'I cannot log into my account, it says my password is incorrect but the reset link is not working.',
        createdAt: subHours(new Date(), 8),
        lastUpdatedAt: subHours(new Date(), 8),
        resolvedAt: null,
        comments: [],
      },
    ];
    
    let ticketsDB = [...initialTickets];
    
    export const ticketService = {
      async getTickets({ page = 1, limit = 10, filters = {} }) {
        await simulateNetworkDelay();
        console.log(`GET ${API_BASE_URL}/tickets`, { page, limit, filters });
    
        let filteredTickets = [...ticketsDB];
    
        if (filters.status && filters.status !== 'All') {
          filteredTickets = filteredTickets.filter(t => t.status === filters.status);
        }
    
        if (filters.category && filters.category !== 'All') {
          filteredTickets = filteredTickets.filter(t => t.category === filters.category);
        }
    
        if (filters.searchTerm) {
          const term = filters.searchTerm.toLowerCase();
          filteredTickets = filteredTickets.filter(t =>
            t.id.toLowerCase().includes(term) ||
            t.userName.toLowerCase().includes(term) ||
            t.userPhone.includes(term)
          );
        }
    
        if (filters.dateRange?.from) {
          filteredTickets = filteredTickets.filter(t => new Date(t.createdAt) >= filters.dateRange.from);
        }
        if (filters.dateRange?.to) {
          filteredTickets = filteredTickets.filter(t => new Date(t.createdAt) <= filters.dateRange.to);
        }
    
        if (filters.sortBy) {
          filteredTickets.sort((a, b) => {
            if (filters.sortBy === 'Created Date') {
              return new Date(b.createdAt) - new Date(a.createdAt);
            }
            if (filters.sortBy === 'Last Updated Date') {
              return new Date(b.lastUpdatedAt) - new Date(a.lastUpdatedAt);
            }
            if (filters.sortBy === 'Status') {
              return a.status.localeCompare(b.status);
            }
            return 0;
          });
        } else {
           filteredTickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
    
        const total = filteredTickets.length;
        const paginatedData = filteredTickets.slice((page - 1) * limit, page * limit);
    
        return {
          data: paginatedData,
          total,
        };
      },
    
      async getTicketById(id) {
        await simulateNetworkDelay();
        console.log(`GET ${API_BASE_URL}/tickets/${id}`);
        const ticket = ticketsDB.find(t => t.id === id);
        if (!ticket) throw new Error('Ticket not found');
        return { ...ticket };
      },
    
      async addComment(ticketId, commentText, isInternal) {
        await simulateNetworkDelay();
        console.log(`POST ${API_BASE_URL}/tickets/${ticketId}/comments`, { commentText, isInternal });
        const ticketIndex = ticketsDB.findIndex(t => t.id === ticketId);
        if (ticketIndex === -1) throw new Error('Ticket not found');
    
        const newComment = {
          author: 'Admin',
          text: commentText,
          date: new Date(),
          isInternal,
        };
    
        ticketsDB[ticketIndex].comments.push(newComment);
        ticketsDB[ticketIndex].lastUpdatedAt = new Date();
    
        return { ...ticketsDB[ticketIndex] };
      },
    
      async updateStatus(ticketId, newStatus) {
        await simulateNetworkDelay();
        console.log(`PATCH ${API_BASE_URL}/tickets/${ticketId}/status`, { newStatus });
        const ticketIndex = ticketsDB.findIndex(t => t.id === ticketId);
        if (ticketIndex === -1) throw new Error('Ticket not found');
    
        ticketsDB[ticketIndex].status = newStatus;
        ticketsDB[ticketIndex].lastUpdatedAt = new Date();
        if (newStatus === 'Resolved') {
          ticketsDB[ticketIndex].resolvedAt = new Date();
        } else {
          ticketsDB[ticketIndex].resolvedAt = null;
        }
    
        return { ...ticketsDB[ticketIndex] };
      },
    
      async getCategories() {
        await simulateNetworkDelay(100);
        return ['Billing Issue', 'Driver Feedback', 'Technical Support', 'Account Issue', 'General Inquiry'];
      }
    };
  