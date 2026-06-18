declare global{
    namespace Express {
        interface Request{
            user_id?: string;
            perm?: string;
        }
    }
}

export {};