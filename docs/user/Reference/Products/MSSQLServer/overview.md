# Overview

CCX supports two Microsoft SQL Server configurations:

| Configuration | Nodes | Use |
|---|---|---|
| **Always On** | 1 primary, 1 secondary | Production. The secondary is kept up to date with an availability group in asynchronous commit mode, and can take over from the primary. |
| **Single server** | 1 | Development and testing. There is no high availability. |

CCX deploys SQL Server with the Standard edition license. For the SQL Server versions that CCX supports, see [Supported databases](../../Supported-Databases.md).

## Scaling

- You cannot add or remove nodes. The Standard edition license does not allow more than two nodes in an availability group, and a Single server datastore cannot be scaled.
- You can extend the storage, but you cannot reduce it. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).

## Storage

- The maximum size depends on the cloud provider.
- You cannot change the volume type of a Single server datastore.

## Further reading

- [Configuration](configurations.md)
- [User management](User-Management.md)
- [Limitations](limitations.md)
- [Backup and restore](backup-restore.md)
