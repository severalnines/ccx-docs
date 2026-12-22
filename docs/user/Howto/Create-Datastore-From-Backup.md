# Create a datastore from a backup

You can create a new datastore from a backup of an existing datastore. The source datastore keeps running. Use it, for example, to test with production data, or to investigate data without touching the production datastore.

This works for MySQL, MariaDB and PostgreSQL datastores.

## Prerequisites

- A MySQL, MariaDB or PostgreSQL datastore with at least one completed backup.
- You created the source datastore. Only the user who created a datastore can create a datastore from its backups.

## Create a datastore from a backup

1. Open the source datastore and go to the **Backups** tab, then **All Backups**.
2. In the row of the backup, click **⋯**, then **Create datastore**.

CCX creates a datastore with the name of the source datastore, followed by `_Copy`. It appears on the **Datastores** tab with the status **Deploying...**. The time it takes depends on the size of the backup. When the status changes to **Available**, the new datastore is ready.

Before you connect, check the trusted sources on the **Firewall** tab of the new datastore. See [Firewall](Firewall.md).

## Limitations

- Point-in-time recovery is not supported. The new datastore contains the data as it was when the backup was taken.
- Valkey and Microsoft SQL Server are not supported.
- To copy data to a datastore owned by another user, or to keep your own copy, see [Export data or copy it to another datastore](Export-Data.md).

## Related

- [Back up and restore a datastore](Restore-backup.md)
- [Export data or copy it to another datastore](Export-Data.md)
