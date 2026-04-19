export class Credential {
  id!: string;
  name!: string;
  username?: string;
  url?: string;
  category: string = 'general';
  server_id?: string;
  notas?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  server_nombre?: string;

  constructor(data?: Partial<Credential>) {
    if (data) Object.assign(this, data);
  }

  get categoryIcon(): string {
    const icons: Record<string, string> = {
      general: 'key-outline',
      servidor: 'server-outline',
      ssh: 'terminal-outline',
      panel: 'grid-outline',
      database: 'library-outline',
      api: 'code-slash-outline',
    };
    return icons[this.category] ?? 'key-outline';
  }
}
