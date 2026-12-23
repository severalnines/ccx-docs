# API

CCX has a REST API. The CCX UI, the Terraform provider and the MCP server all use it. For most automation, use one of these tools instead of calling the API directly:

- [Manage datastores with Terraform](../Howto/Terraform-provider.md): deploy and change datastores, firewall rules and parameter groups as code.
- [MCP server for AI assistants](MCP.md): manage datastores from an AI assistant such as Claude Code, Claude Desktop or Cursor.

## Authentication

Clients authenticate to the API with OAuth2 client credentials: a client ID and a client secret.

1. Open the user menu and click **Account**.
2. Go to the **Security** tab.
3. Under **OAuth2 credentials**, click **Create credentials**.

For the full procedure, see [Create OAuth2 credentials](../Howto/Terraform-provider.md#create-oauth2-credentials).

Each set of credentials acts with the permissions of your own account. Give each tool its own credentials, with a description that says what uses them, so that you can disable or revoke one set without affecting the others.

## API access

For the API reference and the base URL of the API, contact your CCX provider.
