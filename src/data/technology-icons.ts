export const technologyIcons = {
  HTML5: "/icons/html5-original.svg",
  CSS3: "/icons/css3-original.svg",
  JavaScript: "/icons/javascript-original.svg",
  React: "/icons/react-original.svg",
  "Next.js": "/icons/nextjs-original.svg",
  TypeScript: "/icons/typescript-original.svg",
  Redux: "/icons/redux-original.svg",
  "Tailwind CSS": "/icons/tailwindcss-original.svg",
  "Node.js": "/icons/nodejs-original.svg",
  "Express.js": "/icons/express-original.svg",
  PHP: "/icons/php-original.svg",
  Laravel: "/icons/laravel-original.svg",
  MongoDB: "/icons/mongodb-original.svg",
  PostgreSQL: "/icons/postgresql-original.svg",
  MySQL: "/icons/mysql-original.svg",
  Redis: "/icons/redis-original.svg",
  "React Native": "/icons/react-original.svg",
  Electron: "/icons/electron-original.svg",
  AWS: "/icons/amazonwebservices-original-wordmark.svg",
  Docker: "/icons/docker-original.svg",
  Kubernetes: "/icons/kubernetes-plain.svg",
  Nginx: "/icons/nginx-original.svg",
  Git: "/icons/git-original.svg",
  WebSockets: "/icons/socketio-original.svg",
} as const;

export function technologyIconClassName(technology: string) {
  const monochrome = ["Next.js", "Express.js", "WebSockets"].includes(
    technology,
  );
  return `size-4 shrink-0 ${monochrome ? "dark:invert" : ""} ${technology === "AWS" ? "dark:brightness-0 dark:invert" : ""}`;
}
