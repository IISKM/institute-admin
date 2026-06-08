export const Role = {
    SuperAdmin: 'super_admin',
    Admin: 'admin',
    User: 'user',
} as const;
export type Role = typeof Role[keyof typeof Role];
