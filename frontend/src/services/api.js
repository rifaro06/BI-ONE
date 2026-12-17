import { apiClient } from './apiClient';

export const authService = {
  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data.data;
  },
  async login(payload) {
    const { data } = await apiClient.post('/auth/login', payload);
    return data.data;
  },
  async logout() {
    await apiClient.post('/auth/logout');
  },
  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data.data;
  },
  async updateMe(payload) {
    const { data } = await apiClient.put('/auth/me', payload);
    return data.data;
  },
};

export const publicService = {
  async getHome() {
    const { data } = await apiClient.get('/public/home');
    return data.data;
  },
  async getProfiles(level) {
    const { data } = await apiClient.get('/public/profiles', { params: level ? { level } : {} });
    return data.data;
  },
  async getMajors() {
    const { data } = await apiClient.get('/public/majors');
    return data.data;
  },
  async getTeachers(params = {}) {
    const { data } = await apiClient.get('/public/teachers', { params });
    return data;
  },
  async getFacilities(params = {}) {
    const { data } = await apiClient.get('/public/facilities', { params });
    return data.data;
  },
  async getActivities(params = {}) {
    const { data } = await apiClient.get('/public/activities', { params });
    return data;
  },
  async getGalleries(params = {}) {
    const { data } = await apiClient.get('/public/galleries', { params });
    return data;
  },
  async getEvents(params = {}) {
    const { data } = await apiClient.get('/public/events', { params });
    return data;
  },
  async getNews(params = {}) {
    const { data } = await apiClient.get('/public/news', { params });
    return data;
  },
  async getNewsDetail(slug) {
    const { data } = await apiClient.get(`/public/news/${slug}`);
    return data.data;
  },
  async getAnnouncements(params = {}) {
    const { data } = await apiClient.get('/public/announcements', { params });
    return data;
  },
};

export const ppdbService = {
  async getMyRegistration() {
    const { data } = await apiClient.get('/ppdb/my-registration');
    return data.data;
  },
  async saveRegistration(payload) {
    const { data } = await apiClient.post('/ppdb/my-registration', payload);
    return data;
  },
  async uploadDocument(documentType, file) {
    const form = new FormData();
    form.append('document_type', documentType);
    form.append('file', file);
    const { data } = await apiClient.post('/ppdb/documents', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getSummary() {
    const { data } = await apiClient.get('/ppdb/summary');
    return data.data;
  },
};

export const teacherService = {
  async getDashboard() {
    const { data } = await apiClient.get('/teacher/dashboard');
    return data.data;
  },
  async getProfile() {
    const { data } = await apiClient.get('/teacher/profile');
    return data.data;
  },
  async updateProfile(formData) {
    const { data } = await apiClient.post('/teacher/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

export const adminService = {
  async getDashboard() {
    const { data } = await apiClient.get('/admin/dashboard');
    return data.data;
  },
  async getPpdbOptions() {
    const { data } = await apiClient.get('/admin/ppdb/options');
    return data.data;
  },
  async getRegistrations(params = {}) {
    const { data } = await apiClient.get('/admin/ppdb/registrations', { params });
    return data;
  },
  async createManualRegistration(payload) {
    const { data } = await apiClient.post('/admin/ppdb/registrations', payload);
    return data;
  },
  async deleteRegistration(id) {
    const { data } = await apiClient.delete(`/admin/ppdb/registrations/${id}`);
    return data;
  },
  async exportRegistrationsExcel(params = {}) {
    const response = await apiClient.get('/admin/ppdb/registrations/export', {
      params,
      responseType: 'blob',
    });
    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename = match?.[1] || 'Data-PPDB-BI-ONE.xlsx';
    const blobUrl = URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    return filename;
  },
  async getRegistrationDetail(id) {
    const { data } = await apiClient.get(`/admin/ppdb/registrations/${id}`);
    return data.data;
  },
  async verifyDocument(documentId, payload) {
    const { data } = await apiClient.patch(`/admin/ppdb/documents/${documentId}/verify`, payload);
    return data;
  },
  async updateRegistrationStatus(id, payload) {
    const { data } = await apiClient.patch(`/admin/ppdb/registrations/${id}/status`, payload);
    return data;
  },
  async getSchoolProfiles() {
    const { data } = await apiClient.get('/admin/school-profiles');
    return data.data;
  },
  async updateSchoolProfile(id, payload) {
    const { data } = await apiClient.put(`/admin/school-profiles/${id}`, payload);
    return data;
  },
  async getMajors() {
    const { data } = await apiClient.get('/admin/majors');
    return data.data;
  },
  async createMajor(payload) {
    const { data } = await apiClient.post('/admin/majors', payload);
    return data;
  },
  async updateMajor(id, payload) {
    const { data } = await apiClient.put(`/admin/majors/${id}`, payload);
    return data;
  },
  async deleteMajor(id) {
    const { data } = await apiClient.delete(`/admin/majors/${id}`);
    return data;
  },
  async getTeachers() {
    const { data } = await apiClient.get('/admin/teachers');
    return data.data;
  },
  async createTeacher(formData) {
    const { data } = await apiClient.post('/admin/teachers', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateTeacher(id, formData) {
    formData.append('_method', 'PUT');
    const { data } = await apiClient.post(`/admin/teachers/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deleteTeacher(id) {
    const { data } = await apiClient.delete(`/admin/teachers/${id}`);
    return data;
  },
  async getFacilities() {
    const { data } = await apiClient.get('/admin/facilities');
    return data.data;
  },
  async createFacility(formData) {
    const { data } = await apiClient.post('/admin/facilities', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateFacility(id, formData) {
    formData.append('_method', 'PUT');
    const { data } = await apiClient.post(`/admin/facilities/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deleteFacility(id) {
    const { data } = await apiClient.delete(`/admin/facilities/${id}`);
    return data;
  },
  async getNews() {
    const { data } = await apiClient.get('/admin/news');
    return data.data;
  },
  async createNews(formData) {
    const { data } = await apiClient.post('/admin/news', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateNews(id, formData) {
    formData.append('_method', 'PUT');
    const { data } = await apiClient.post(`/admin/news/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deleteNews(id) {
    const { data } = await apiClient.delete(`/admin/news/${id}`);
    return data;
  },
  async getAnnouncements() {
    const { data } = await apiClient.get('/admin/announcements');
    return data.data;
  },
  async createAnnouncement(payload) {
    const { data } = await apiClient.post('/admin/announcements', payload);
    return data;
  },
  async updateAnnouncement(id, payload) {
    const { data } = await apiClient.put(`/admin/announcements/${id}`, payload);
    return data;
  },
  async deleteAnnouncement(id) {
    const { data } = await apiClient.delete(`/admin/announcements/${id}`);
    return data;
  },
  async getActivities() {
    const { data } = await apiClient.get('/admin/activities');
    return data.data;
  },
  async createActivity(formData) {
    const { data } = await apiClient.post('/admin/activities', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateActivity(id, formData) {
    formData.append('_method', 'PUT');
    const { data } = await apiClient.post(`/admin/activities/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deleteActivity(id) {
    const { data } = await apiClient.delete(`/admin/activities/${id}`);
    return data;
  },
  async getGalleries() {
    const { data } = await apiClient.get('/admin/galleries');
    return data.data;
  },
  async createGallery(formData) {
    const { data } = await apiClient.post('/admin/galleries', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async updateGallery(id, formData) {
    formData.append('_method', 'PUT');
    const { data } = await apiClient.post(`/admin/galleries/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deleteGallery(id) {
    const { data } = await apiClient.delete(`/admin/galleries/${id}`);
    return data;
  },
  async getEvents() {
    const { data } = await apiClient.get('/admin/events');
    return data.data;
  },
  async createEvent(payload) {
    const { data } = await apiClient.post('/admin/events', payload);
    return data;
  },
  async updateEvent(id, payload) {
    const { data } = await apiClient.put(`/admin/events/${id}`, payload);
    return data;
  },
  async deleteEvent(id) {
    const { data } = await apiClient.delete(`/admin/events/${id}`);
    return data;
  },
  async getSettings() {
    const { data } = await apiClient.get('/admin/settings');
    return data.data;
  },
  async updateWhatsappSettings(targets) {
    const { data } = await apiClient.put('/admin/settings/whatsapp', { targets });
    return data;
  },
  async createAdminAccount(payload) {
    const { data } = await apiClient.post('/admin/settings/admins', payload);
    return data;
  },
  async updateAdminAccount(id, payload) {
    const { data } = await apiClient.patch(`/admin/settings/admins/${id}`, payload);
    return data;
  },
  async deleteAdminAccount(id) {
    const { data } = await apiClient.delete(`/admin/settings/admins/${id}`);
    return data;
  },
};
