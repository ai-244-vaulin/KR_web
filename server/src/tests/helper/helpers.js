export const DEFAULT_PASSWORD_FOR_DEVELOPING = "123456";

export function randomName() {
    return `User${Math.floor(Math.random() * 1000)}`;
}

export function randomEmail() {
    return `user${Math.floor(Math.random() * 1000)}@example.com`;
}