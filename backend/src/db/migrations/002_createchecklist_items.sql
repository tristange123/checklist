CREATE TABLE checklist_items (
    id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    task_name TEXT NOT NULL,
    user_id UUID NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    position INTEGER NOT NULL,
    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);