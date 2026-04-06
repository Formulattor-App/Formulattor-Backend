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

interface TemporaryUser {
    id: number;
    email: string;
    nome: string;
    senha: string | null;
    datanascimento: Date | null;
    pontuacao: number | null;
    settings: string | number | boolean | JsonObject | JsonArray | null;
    email_amizades: string[];
    admin: boolean;
}