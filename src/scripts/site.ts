// Book routes start with a slash, including when hosted at the domain root.
export const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
