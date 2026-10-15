This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Run locally or with Docker

For local development, start the backend from `backend/` with `go run .`, then
start the frontend from `frontend/` with:

```sh
npm ci
npm run dev
```

The backend defaults to `http://localhost:8080`. Both the development server
and `npm start` listen on all network interfaces on port `3000`, so teammates
can use `http://<host-lan-ip>:3000` when the host firewall allows incoming
traffic on ports `3000` and `8080`. To run a local production build, use
`npm run build` followed by `npm start`.

From the repository root, run with Docker using:

```sh
docker compose up --build
```

Open `http://localhost:3000`, or use `http://<host-lan-ip>:3000` from another
computer. Compose publishes ports `3000` (frontend) and `8080` (backend), and
both must be reachable through the host firewall. Inside Docker,
`INTERNAL_API_URL=http://back:8080` is used for server-side API requests and
media proxying; locally, it defaults to `http://localhost:8080`.
