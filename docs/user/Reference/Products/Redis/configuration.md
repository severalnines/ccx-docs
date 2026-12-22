# Configuration

:::note

CCX no longer offers Redis for new datastores. This page is for existing Redis datastores. For new datastores, use Valkey. See [Valkey configuration](../Valkey/configuration.md).

:::

## Volume size

Redis is an in-memory database. The volume size is fixed at twice the amount of RAM of the instance. Because of this, you cannot:

- choose the storage size in the deploy wizard.
- extend the storage.

## Persistence

Redis is configured to use both AOF and RDB for persistence. These configuration parameters are set:

- `appendonly yes`
- default values for AOF
- default values for RDB
