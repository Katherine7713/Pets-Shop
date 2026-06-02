export interface User {
    id:         string;
    email:      string;
    username:   string;
    avatarUrl?: string;
    rol:        'cliente' | 'refugio';
}