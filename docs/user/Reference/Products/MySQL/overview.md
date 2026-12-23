# Overview

CCX offers MySQL in two configurations:

- **Primary / Replicas** (shown as **Master / Replicas** in the console): MySQL replication with one primary and read-only replicas.
- **Multi-Primary** (shown as **Multi-Master** in the console): Percona XtraDB Cluster, where every node accepts writes.

Use Primary / Replicas for general-purpose applications. Use Multi-Primary only if you migrate an application that already runs on Percona XtraDB Cluster.

If you are new to Percona XtraDB Cluster, read the [Percona XtraDB Cluster limitations](https://docs.percona.com/percona-xtradb-cluster/8.4/limitation.html) and the [Percona XtraDB Cluster overview](https://docs.percona.com/percona-xtradb-cluster/8.4/intro.html) first. They help you decide if your application can benefit from it. Every table in a Multi-Primary datastore must have a primary key.

Primary / Replicas uses MySQL replication based on GTIDs. Replication is semi-synchronous: the primary waits for a replica to acknowledge each transaction, and falls back to asynchronous replication if no replica answers within 10 seconds.

For the MySQL versions that CCX offers, see [Supported databases](../../Supported-Databases.md).

## Scaling

You can scale storage and nodes while the datastore is online. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).

### Nodes (horizontal)

- The node counts you can choose depend on your CCX installation. By default, a datastore has 1, 2 or 3 nodes.
- A Multi-Primary datastore must have an odd number of nodes. By default, 1 or 3.

### Nodes (vertical)

You cannot change the instance type of an existing node. To move to a larger instance type, add nodes with the larger instance type, then remove the smaller nodes.

### Storage

- The maximum storage size depends on the cloud provider and the instance size.
- You can increase the storage size. You cannot decrease it.

## Further reading

- [Backup](Backup.md)
- [Restore](restore.md)
- [Configuration](configuration.md)
- [Importing data](Importing-Data.md)
- [Importing data from Google Cloud SQL](Importing-Data-from-GCP.md)
- [Importing data from Amazon RDS](Importing-Data-from-AWS-RDS.md)
- [Limitations](limitations.md)
- [TLS connections](TLS-Connection.md)
- [User management](User-Management.md)
