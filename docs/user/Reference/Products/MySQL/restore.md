# Restore

You can restore a MySQL backup in two ways:

- Restore it on the existing datastore, with or without point-in-time recovery (PITR).
- Create a new datastore from it. See [Create datastore from backup](../../../Howto/Create-Datastore-From-Backup.md).

For the steps in the CCX UI, see [Backup and restore](../../../Howto/Restore-backup.md). A restore can take a long time. The time depends on the size of the backup and, for PITR, on the number of binary logs CCX must replay.

## Restore on the existing datastore

:::danger

A restore overwrites all data in the datastore. Changes made after the restore point are lost.

:::

CCX restores the full `xtrabackup` backup and the incremental backups up to the one you select. With PITR, CCX then replays the binary logs up to the time you select. Without PITR, the datastore returns to the state of the backup.

CCX backs up the binary logs every minute. See [Backup](Backup.md).

## Restore on a new datastore

CCX creates a new datastore from the selected backup. The source datastore is not changed. Point-in-time recovery is not available for this option.
