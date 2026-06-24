type User = { id: string; name: string; email: string };

export async function login(email: string, password: string): Promise<User> {
    // TODO: replace with real API/Firebase call
    throw new Error('Not implemented');
}

export async function logout(): Promise<void> {
    // TODO: replace with real API/Firebase call
}

export async function register(email: string, password: string, name: string): Promise<User> {
    // TODO: replace with real API/Firebase call
    throw new Error('Not implemented');
}
