# Fly.io Deployment Guide

This guide explains how to deploy TavataanX to Fly.io with cost optimization and SQLite persistence.

## Prerequisites

1. Install Fly.io CLI:
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. Sign up or log in to Fly.io:
   ```bash
   fly auth signup  # or fly auth login
   ```

## First-Time Deployment

### 1. Initialize Fly.io App

```bash
fly launch --no-deploy
```

When prompted:
- Choose app name: `tavataanx` (or your preferred name)
- Choose region: `arn` (Stockholm - closest to Finland)
- Do NOT add PostgreSQL or Redis
- Say "No" to deploying now

### 2. Create Persistent Volume for SQLite

The database needs a persistent volume to survive restarts:

```bash
fly volumes create tavataanx_data --region arn --size 1
```

### 3. Set Secrets

Set your session secret (important for security):

```bash
fly secrets set SESSION_SECRET=$(openssl rand -base64 32)
```

### 4. Deploy the Application

```bash
fly deploy
```

This will:
- Build the Docker image
- Push it to Fly.io
- Run database migrations automatically on startup
- Start the application

### 5. Open Your App

```bash
fly open
```

## Cost Optimization Features

The deployment is configured for minimal costs:

1. **Auto-stop/Auto-start**:
   - App automatically stops when idle (no traffic)
   - Automatically starts when a request comes in
   - `min_machines_running = 0` means it scales to zero

2. **Minimum Machine Size**:
   - 256MB RAM
   - Shared CPU
   - Perfect for small traffic apps

3. **Single Region**:
   - Deployed only to Stockholm (arn)
   - Closest to Finland

### Expected Costs

With these settings:
- **When idle**: ~$0/month (stopped machines don't cost anything)
- **When active**: ~$0.01-0.02/hour for the machine
- **Volume storage**: ~$0.15/month for 1GB

For a low-traffic app that sleeps most of the time, expect **$1-5/month**.

## Monitoring and Management

### View logs
```bash
fly logs
```

### Check app status
```bash
fly status
```

### SSH into the machine
```bash
fly ssh console
```

### Check volume status
```bash
fly volumes list
```

### Scale to always-on (if needed)
```bash
fly scale count 1 --max-per-region 1
```

## Database Management

### Access the database via SSH

```bash
fly ssh console
cd /data
ls -lah
```

### Backup the database

```bash
# Download the database file
fly ssh sftp get /data/tavataanx.db ./backup.db
```

### Restore a database backup

```bash
# Upload a database file
fly ssh sftp shell
put ./backup.db /data/tavataanx.db
exit

# Restart the app
fly apps restart tavataanx
```

## Updates and Redeployment

After making changes to your code:

```bash
fly deploy
```

The deployment will:
1. Build a new image
2. Run migrations (safe to run multiple times)
3. Replace the old machine with the new one
4. Volume data persists across deployments

## Troubleshooting

### App won't start

Check logs:
```bash
fly logs
```

### Database issues

SSH in and check:
```bash
fly ssh console
ls -la /data
```

### Reset volume (DANGER: deletes all data)

```bash
fly volumes delete tavataanx_data
fly volumes create tavataanx_data --region arn --size 1
fly deploy
```

### Check machine metrics

```bash
fly dashboard
```

## Environment Variables

Current environment variables:
- `NODE_ENV=production` (set in fly.toml)
- `PORT=3000` (set in fly.toml)
- `SESSION_SECRET` (set via fly secrets)

To add more:
```bash
fly secrets set KEY=value
```

## Scaling Options

### Increase memory (if needed)
```bash
fly scale memory 512
```

### Add more regions (increases cost)
```bash
fly regions add lhr  # London
```

### Disable auto-stop (always-on)
Edit `fly.toml` and change:
```toml
auto_stop_machines = "off"
min_machines_running = 1
```

Then deploy:
```bash
fly deploy
```

## Health Checks

The app is configured with health checks at `/posts`:
- Checked every 30 seconds
- 10 second grace period on startup
- 5 second timeout

## Notes

- SQLite with WAL mode works well for small-to-medium traffic
- For high traffic, consider migrating to PostgreSQL
- Fly.io free tier includes 3 shared VMs and 3GB storage
- Auto-stop/auto-start has ~1-2 second cold start time
