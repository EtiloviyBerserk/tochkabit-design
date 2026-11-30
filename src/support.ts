export const SUPPORT = { username: "@tochkabit_support", url: "https://t.me/tochkabit_support" } as const;
export const supportForOrder = (id: string) => `${SUPPORT.url}?text=${encodeURIComponent(`Здравствуйте! Вопрос по заявке ${id}.`)}`;
