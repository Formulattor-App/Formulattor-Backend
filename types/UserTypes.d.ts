interface NewUser {
    id: number;
    name?: string;
    email: string;
    password: string;
    settings: {
        publicAccount: boolean;
        websiteTheme: string;
    };
}