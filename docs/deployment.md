# Free Testing Deployment

## Recommended services

- **Frontend:** Vercel, using the `frontend` directory as the Root Directory.
- **Backend:** Render Web Service, using the included `render.yaml` blueprint.
- **Database:** Neon PostgreSQL Free plan.

## Deployment order

1. Create a private GitHub repository and push this project.
2. Create a Neon PostgreSQL project and copy its pooled connection string.
3. Create the Render Web Service from the repository and set the secret environment variables.
4. Wait for the backend URL, then set `APP_URL` to that URL.
5. Deploy the `frontend` directory to Vercel.
6. Set Vercel `NEXT_PUBLIC_API_URL` to the Render backend URL.
7. Set Render `FRONTEND_URL` to the Vercel URL and redeploy the backend.
8. Run the development administrator seed once through the Render shell using a private password.
9. Test the login, language switcher, dark/light mode, mobile browser layout, and API access.

## Required secret variables

### Render

- `DATABASE_URL`
- `JWT_SECRET`
- `APP_URL`
- `FRONTEND_URL`
- `SEED_ADMIN_USERNAME`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

### Vercel

- `NEXT_PUBLIC_API_URL`

Never commit `.env` files, database passwords, JWT secrets, or administrator passwords to GitHub.

## Free-plan limitations

This is a testing/staging deployment. Render Free services can sleep when idle, and free database services have storage and activity limits. Before real school usage, we need backups, monitoring, secure HttpOnly refresh cookies, rate limiting, and a paid or reliably hosted production plan.
