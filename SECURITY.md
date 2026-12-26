# Security policy

The latest stable release and main are the supported versions. The game runs locally in a browser and stores settings, a checkpoint and ending history in the browser origin. Shared hosts may share that origin with other applications. Use a dedicated origin for sensitive deployments.

For a vulnerability, use **Security → Report a vulnerability** if enabled. Otherwise open a minimal issue requesting a private reporting channel without revealing the vulnerability. Include the affected release, browser, impact and minimum reproduction in the private report. Never attach credentials, cookies or personal data.

Host the production output over HTTPS. Keep development servers private. Review dependencies and any changes to service-worker scope, HTML insertion or persistent data before deployment.
