# Limitations

This page lists the limitations of Microsoft SQL Server datastores in CCX.

## License

CCX deploys SQL Server with a Standard edition license by default. With the Standard edition, features that need the Enterprise edition are not available. For the differences, see "Editions and supported features" for your SQL Server version in the Microsoft documentation. The SQL Server versions that CCX supports are listed in [Supported databases](../../Supported-Databases.md).

## Configurations

- **Single server**: one node, no high availability. You cannot add nodes.
- **Always On** (shown as **Always On (async commit mode)** in the console): two nodes, one primary and one secondary, in asynchronous commit mode.

## Always On limitations

- Only asynchronous commit mode is supported. A failover can lose the most recent transactions that had not reached the secondary.
- You cannot add or remove nodes. A Standard edition license does not allow more than two nodes in an availability group.
- `ccxdb` is the only database in the availability group.

## User-created databases are not replicated

In the Always On configuration, only `ccxdb` is replicated to the secondary. Databases that you create are not:

- They exist only on the current primary.
- They are not copied to a new node that CCX adds, for example after an automatic repair.
- They can be lost after a failover, an automatic repair or another lifecycle operation.

Store data that must be highly available in `ccxdb`.
