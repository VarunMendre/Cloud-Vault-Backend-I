# CloudVault Backend 🚀

CloudVault is a robust, production-ready backend for a Personal Cloud Drive application. Built with **Node.js** and **Express**, it provides a secure and scalable environment for managing files and directories, integrating seamlessly with AWS storage and Razorpay for subscriptions. It is designed to run both on traditional servers and as a **Serverless** application on AWS Lambda.

## 🌟 Key Features

### 🔐 Authentication & Security
- **Multi-Layered Auth**: Custom JWT-based cookie authentication with Redis-backed session management.
- **RBAC (Role-Based Access Control)**: Granular permissions for **Owners**, **Admins**, and **Regular Users**.
- **Secure Registration**: OTP-based email verification using **Resend**.
- **Enhanced Security**: 
  - Password hashing with **Bcrypt**.
  - Request **Throttling** and **Rate Limiting** to prevent brute-force attacks.
  - Security headers with **Helmet** and strict **CORS** policies.
  - Content sanitization with **DOMPurify**.

### 📁 File & Storage Management
- **AWS S3 Integration**: High-performance multi-part file uploads and management.
- **CloudFront Support**: Signed URLs for secure and fast content delivery.
- **Hierarchical Structure**: Full CRUD operations for directories and files.
- **Resource Actions**: Rename, Move, Delete (Soft/Hard), and detailed metadata retrieval.

### 🤝 Sharing & Collaboration
- **Direct Sharing**: Share files/folders with specific users by email/ID.
- **Public Links**: Generate secure, time-limited, or permanent public share links.
- **Collaborator Management**: Add, update, or remove access permissions for shared resources.

### 💳 Subscription & Payments
- **Razorpay Integration**: Automated subscription lifecycle management (Create, Upgrade, Cancel, Resume, Pause).
- **Advanced State Machine**: Handles complex transitions: `pending` -> `halted` (Day 3) -> `cancelled/purge` (Day 4).
- **Webhook Processing**: Robust handling of Razorpay events (Invoice Paid, Payment Failed, Subscription Halted/Cancelled).
- **Plan Management**: Tiered storage plans with automated limit enforcement.
- **Invoicing**: Automated generation and retrieval of subscription invoices.

### 🛠 Administrative Operations
- **User Management**: View all users, manage roles (Owner/Admin/User), and handle account recovery.
- **System Oversight**: Administrative view and management of user files.
- **Session Control**: Logout users by ID or terminate all active sessions.

### 🔄 External Integrations
- **Google Drive Import**: Seamlessly import files directly from Google Drive using Google APIs.
- **Automated CI/CD**: Custom GitHub Webhook handler for automated server deployment via bash scripts.

### ⚙️ Background Tasks (Cron Jobs)
- **Subscription Processor**: Daily checks for subscription states and renewals.
- **Storage Cleanup**: Automated cleanup of orphaned or failed uploads to save storage costs.
- **Trial Management**: Processing and transitioning of trial users.

---

## 🛠 Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Runtime** | Node.js (v20.x supported) |
| **Framework** | Express.js, Serverless Framework |
| **Database** | MongoDB (Mongoose) |
| **Caching/Session** | Redis |
| **Cloud Infrastructure**| AWS (Lambda, S3, CloudFront) |
| **Payments** | Razorpay |
| **Validation** | Zod |
| **Communication** | Resend (Email), Axios |

---

## 🏗 Project Structure

```text
├── lambdas/
│   ├── auth/            # Authentication HTTP Lambda
│   ├── main/            # Drive, sharing, subscriptions, and webhook HTTP Lambda
│   ├── cron/            # Scheduled-job dispatcher Lambda
│   └── shared/          # Common HTTP middleware and Lambda initialization
├── config/             # DB and core configurations
├── controllers/        # Business logic for API endpoints
├── cron-jobs/          # Scheduled background tasks (Subscription/Trial state processing)
├── handlers/           # Lambda specific handlers (e.g., authLambda)
├── middlewares/        # Auth and validation middlewares
├── models/             # Mongoose schemas (User, File, Directory, Subscription, Webhook, etc.)
├── routes/             # API route definitions
├── services/           # External service integrations (AWS, Google, Razorpay, Email)
├── utils/              # Helper functions, rate limiters, and throttlers
├── validators/         # Zod schemas for request validation
├── app.js              # Application entry point (Express)
├── lamda.js            # Serverless entry point
└── serverless.yml      # Serverless Framework configuration
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB & Redis
- AWS S3 Bucket & CloudFront Distribution
- Razorpay API Keys
- Google Cloud Console Project (for Drive Import)

### Installation
1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd server
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Configure environment variables:
   - Create a `.env` file based on `.env.example`.
   - Add your connection strings, API keys, and secrets.

4. Run the setup script:
   ```bash
   npm run setup
   ```

5. Start the server:
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

### Serverless Deployment

The production Serverless stack deploys three Lambda functions together:

- **Auth** handles `/auth/*` and authentication-related `/user/*` endpoints.
- **Main** handles the remaining HTTP API routes.
- **Cron** receives scheduled EventBridge events for subscription processing, trial transitions, and upload cleanup.

Auth and Main share one API Gateway HTTP API on `api.cloudvault.varunmendre.cloud`. Cron is invoked by EventBridge and is not exposed as a public API route. The deployment creates a new `StorageApp-Serverless-v2-prod` stack; it does not replace the existing `StorageApp-Serverless-dev` stack. The existing `BUCKET_NAME` bucket is reused for application file objects.

Request and validate an ACM certificate for `api.cloudvault.varunmendre.cloud` in `ap-south-1` before deploying. The stack uses that certificate to create the API Gateway regional custom domain and mapping, then outputs the CNAME target for Cloudflare.

For a manual deployment, configure the environment variables used by `serverless.yml`, then run:

```bash
npx serverless deploy --stage prod
```

The `deploy-backend.yml` GitHub Actions workflow deploys all three functions on pushes to `main` and supports manual runs. It authenticates to AWS through GitHub OIDC; do not add long-lived AWS access keys to GitHub.
The API accepts browser requests from the configured `CLIENT_ORIGIN` and `https://app.cloudvault.varunmendre.cloud`.

Configure these GitHub repository secrets before enabling deployment:

- AWS deployment: `AWS_DEPLOY_ROLE_ARN`
- Database/cache: `DB_URL`, `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_USERNAME`
- Application: `MY_SECRET_KEY`, `CLIENT_ORIGIN`, `CLIENT_URL`, `BUCKET_NAME`, `API_CERTIFICATE_ARN`
- File delivery: `CLOUDFRONT_PRIVATE_KEY`, `CLOUDFRONT_KEY_PAIR_ID`, `CLOUDFRONT_DOMAIN`
- `CLOUDFRONT_PRIVATE_KEY` accepts the full PEM private key or its base64-encoded contents; keep it in GitHub Secrets and do not commit it.
- Integrations: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `OTP_RESEND_KEY`, `RESEND_API_KEY`, `GOOGLE_LOGIN_CLIENT_ID`
- Optional user-facing GitHub OAuth: add `OAUTH_GITHUB_CLIENT_ID` and `OAUTH_GITHUB_CLIENT_SECRET` as repository secrets (secret names must not start with GitHub's reserved `GITHUB_` prefix). The workflow maps them to the Lambda runtime variables `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. They can be omitted until GitHub login is configured; login returns a clear unavailable response while they are absent. GitHub Actions deployment uses OIDC and does not use these app-login credentials.
- Email sender: `RESEND_FROM_EMAIL` (use an address on a domain verified with Resend). Resend credentials and sender can be left unset for the initial deployment; email operations will fail explicitly until they are configured and the stack is redeployed.
- Optional Telegram notifications: `TELEGRAM_TO`, `TELEGRAM_TOKEN`

The AWS OIDC deployment role and GitHub trust relationship must be created before the first workflow run. Keep the values above in GitHub Secrets; never commit them or paste them into chat.

---

## 🛣 API Endpoints (Brief)

- `/auth` - Authentication (Google, Logout)
- `/user` - User registration, login, profile, and basic management.
- `/users` - **Admin/Owner** operations (List users, change roles, recover accounts).
- `/file` - File CRUD and uploads.
- `/directory` - Directory management.
- `/share` - Resource sharing and public links.
- `/import` - Google Drive imports.
- `/subscriptions` - Payment and plan management.
- `/webhooks` - Razorpay webhook handlers.

---

Developed with ❤️ for secure file management.
